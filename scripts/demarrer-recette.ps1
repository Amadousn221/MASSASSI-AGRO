# Windows PowerShell 5.1 / 7; only an already started, isolated local stack.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
try {
    if (Test-Path -LiteralPath 'supabase/.temp/project-ref') { throw 'Projet lie : recette locale refusee.' }
    foreach ($tool in @('docker','supabase','node','npm.cmd')) { Get-Command $tool -ErrorAction Stop | Out-Null }
    $nodeVersion = & node --version
    if ($LASTEXITCODE -ne 0 -or $nodeVersion -notmatch '^v24\.') { throw 'Node.js 24 requis.' }
    $cliVersion = (& supabase --version 2>$null | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or $cliVersion -notmatch '^3\.1\.0$') { throw 'Supabase CLI 3.1.0 requis pour cette recette.' }

    # Inspect all containers in the exact project, not unrelated stacks.
    $ids = @(& docker ps -q --filter 'name=massassi-agro-local')
    if ($LASTEXITCODE -ne 0 -or $ids.Count -eq 0) { throw 'Stack MASSASSI local absent. Suivre la procedure de demarrage dans le guide.' }
    $raw = & docker inspect @ids
    if ($LASTEXITCODE -ne 0) { throw 'Inspection Docker impossible.' }
    $containers = @(($raw | Out-String | ConvertFrom-Json))
    $db = @($containers | Where-Object { $_.Name -eq '/supabase_db_massassi-agro-local' })
    if ($db.Count -ne 1 -or -not $db[0].State.Running) { throw 'Conteneur base MASSASSI introuvable.' }
    $api = @($containers | Where-Object { $_.Name -eq '/supabase_kong_massassi-agro-local' })
    if ($api.Count -ne 1 -or -not $api[0].State.Running) { throw 'Conteneur API MASSASSI introuvable.' }
    $ports = @()
    foreach ($c in $containers) {
        if ($c.Name -notmatch '^/supabase_.+_massassi-agro-local$') { throw 'Conteneur ambigu : verifier les projets Docker.' }
        if ($c.HostConfig.NetworkMode -eq 'host') { throw 'Reseau host interdit.' }
        foreach ($property in $c.NetworkSettings.Ports.PSObject.Properties) {
            foreach ($binding in @($property.Value)) {
                if ($null -eq $binding) { continue }
                if ($binding.HostIp -notin @('127.0.0.1','::1')) { throw 'Port Docker non isole : ne pas continuer.' }
                $ports += [string]$binding.HostPort
            }
        }
    }
    if ('54321' -notin $ports -or '54322' -notin $ports) { throw 'Ports API/base attendus absents.' }
    # Read only the local publishable key; never print the status JSON.
    $statusText = & supabase status -o json 2>$null
    if ($LASTEXITCODE -ne 0) { throw 'Supabase status a echoue.' }
    $status = ($statusText | Out-String | ConvertFrom-Json)
    if ($status.API_URL -ne 'http://127.0.0.1:54321' -or $status.PUBLISHABLE_KEY -notmatch '^sb_publishable_[A-Za-z0-9_-]+$') { throw 'Configuration API locale invalide.' }
    $dbUri = [uri]$status.DB_URL
    if ($dbUri.Host -ne '127.0.0.1' -or $dbUri.Port -ne 54322 -or $dbUri.AbsolutePath -ne '/postgres' -or $dbUri.UserInfo -notmatch '^postgres:') { throw 'URL base locale invalide.' }

    # Read migration history through the exact running container. No reset or migration writes.
    $expected = @(Get-ChildItem -LiteralPath 'supabase/migrations' -Filter '*.sql' | ForEach-Object {
        if ($_.BaseName -notmatch '^(\d+)_') { throw 'Nom de migration invalide.' }
        $Matches[1]
    } | Sort-Object)
    if ($expected.Count -lt 18) { throw 'Version incomplete : migrations manquantes.' }
    $previousPassword = [Environment]::GetEnvironmentVariable('PGPASSWORD','Process')
    try {
        $env:PGPASSWORD = [uri]::UnescapeDataString(($dbUri.UserInfo -split ':',2)[1])
        $applied = @(& docker exec -e PGPASSWORD supabase_db_massassi-agro-local psql -X -w -h 127.0.0.1 -U postgres -d postgres -Atq -v ON_ERROR_STOP=1 -c 'select version from supabase_migrations.schema_migrations order by version' 2>$null)
        if ($LASTEXITCODE -ne 0) { throw 'Lecture historique des migrations impossible.' }
    } finally {
        [Environment]::SetEnvironmentVariable('PGPASSWORD',$previousPassword,'Process')
    }
    if (($expected -join ',') -ne (($applied | Sort-Object) -join ',')) { throw 'Historique different des migrations de cette branche. Aucun changement applique.' }
    # Refuse an occupied port instead of starting a second app.
    $listener = @(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)
    if ($listener.Count -gt 0) { throw 'Port 3000 deja utilise. Fermer le serveur concerne manuellement.' }
    $settings = [ordered]@{
        SUPABASE_LOCAL_URL = 'http://127.0.0.1:54321'
        SUPABASE_LOCAL_PUBLISHABLE_KEY = [string]$status.PUBLISHABLE_KEY
        MASSASSI_LOCAL_APP_ORIGIN = 'http://127.0.0.1:3000'
        MASSASSI_CATALOGUE_MODE = 'supabase'
        MASSASSI_ORDER_REQUESTS_ENABLED = '1'
        MASSASSI_PROCUREMENT_ENABLED = '1'
        MASSASSI_CONFIRMATIONS_ENABLED = '1'
        MASSASSI_LOGISTICS_ENABLED = '1'
        MASSASSI_FINANCE_ENABLED = '1'
        MASSASSI_COST_ENABLED = '1'
        MASSASSI_DASHBOARD_ENABLED = '1'
        MASSASSI_CUSTOMER_PAYMENT_ENABLED = '1'
        MASSASSI_FINANCE_EXPORT_ENABLED = '1'
    }
    $previous = @{}
    try {
        foreach ($key in $settings.Keys) {
            $previous[$key] = [Environment]::GetEnvironmentVariable($key,'Process')
            [Environment]::SetEnvironmentVariable($key,$settings[$key],'Process')
        }
        Set-Location -LiteralPath (Join-Path $root 'ambaz-nextjs-v2-[Updated]')
        & node scripts/install-state.mjs check
        if ($LASTEXITCODE -ne 0) {
            & npm.cmd ci --no-audit --no-fund
            if ($LASTEXITCODE -ne 0) { throw 'Installation des dependances en echec.' }
            & node scripts/install-state.mjs mark
            if ($LASTEXITCODE -ne 0) { throw 'Marqueur installation en echec.' }
        }
        Write-Host 'Recette locale uniquement : http://127.0.0.1:3000'
        Write-Host 'Catalogue et comptes synthetiques a provisionner selon le guide. Aucun envoi reel.'
        & npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
        if ($LASTEXITCODE -ne 0) { throw 'Serveur Ambaz en echec.' }
    } finally {
        foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process') }
    }
} finally {
    Pop-Location
}
