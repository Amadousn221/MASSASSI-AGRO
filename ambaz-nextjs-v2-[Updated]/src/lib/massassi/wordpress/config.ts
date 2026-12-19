/*
  Configuration de la connexion à WordPress (Hostinger) — SERVEUR UNIQUEMENT.
  Ne jamais importer ce fichier depuis un composant client. Aucune variable ici ne commence par NEXT_PUBLIC_.
  Les identifiants ne sont lus que dans l'environnement du serveur (Vercel : variables d'environnement du projet).
  Rien n'est appelé sur le réseau : ce module valide seulement la configuration.
*/

export type WordPressConfig = {
  baseUrl: string; // ex. https://backend.exemple.com (sans barre finale, sans identifiants)
  apiPath: string; // espace de noms du plugin métier : /wp-json/massassi/v1
  user: string;
  appPassword: string;
  timeoutMs: number;
  retries: number;
};

export type ConfigIssue = 'integration_disabled' | 'production_not_approved' | 'missing' | 'invalid_url' | 'insecure_url';

export type ConfigResult =
  | { ok: true; config: WordPressConfig }
  | { ok: false; issue: ConfigIssue; fields: string[] };

type Env = Record<string, string | undefined>;

const REQUIRED = ['WP_API_BASE_URL', 'WP_API_USER', 'WP_API_APP_PASSWORD'] as const;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/*
  Garde-fous :
  1. WP_INTEGRATION_ENABLED doit valoir « 1 » : sans cela, aucune connexion, même si les variables existent.
  2. En production Vercel (VERCEL_ENV=production), WP_PRODUCTION_GO=1 est en plus exigé : c'est le GO explicite du PO.
     Les déploiements « Preview » peuvent donc tester contre WordPress sans que les clients y soient exposés.
  3. HTTPS obligatoire (HTTP toléré uniquement sur localhost).
  4. L'URL ne doit contenir ni identifiant, ni requête, ni fragment.
*/
export function readWordPressConfig(env: Env = process.env): ConfigResult {
  if (env.WP_INTEGRATION_ENABLED !== '1') return { ok: false, issue: 'integration_disabled', fields: ['WP_INTEGRATION_ENABLED'] };
  if (env.VERCEL_ENV === 'production' && env.WP_PRODUCTION_GO !== '1') {
    return { ok: false, issue: 'production_not_approved', fields: ['WP_PRODUCTION_GO'] };
  }
  const missing = REQUIRED.filter((k) => !env[k] || !env[k]!.trim());
  if (missing.length) return { ok: false, issue: 'missing', fields: [...missing] };

  let url: URL;
  try { url = new URL(env.WP_API_BASE_URL!.trim()); } catch { return { ok: false, issue: 'invalid_url', fields: ['WP_API_BASE_URL'] }; }
  if (url.username || url.password || url.search || url.hash) return { ok: false, issue: 'invalid_url', fields: ['WP_API_BASE_URL'] };
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname))) {
    return { ok: false, issue: 'insecure_url', fields: ['WP_API_BASE_URL'] };
  }

  const num = (v: string | undefined, d: number, min: number, max: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= min && n <= max ? Math.floor(n) : d;
  };
  return {
    ok: true,
    config: {
      baseUrl: url.origin + url.pathname.replace(/\/+$/, ''),
      apiPath: '/wp-json/massassi/v1',
      user: env.WP_API_USER!.trim(),
      // Les « mots de passe d'application » WordPress s'écrivent avec des espaces : on les retire.
      appPassword: env.WP_API_APP_PASSWORD!.replace(/\s+/g, ''),
      timeoutMs: num(env.WP_API_TIMEOUT_MS, 8000, 1000, 20000),
      retries: num(env.WP_API_RETRIES, 1, 0, 2),
    },
  };
}

/* Description sans secret, pour les journaux et le contrôle de santé : l'hôte seul, jamais l'utilisateur ni le mot de passe. */
export function describeConfig(r: ConfigResult): string {
  if (r.ok === false) return `wordpress: indisponible (${r.issue}: ${r.fields.join(', ')})`;
  return `wordpress: ${new URL(r.config.baseUrl).host} (délai ${r.config.timeoutMs} ms, ${r.config.retries} nouvelle(s) tentative(s))`;
}

/* En-tête d'authentification (HTTP Basic avec mot de passe d'application). À n'utiliser que dans un appel serveur. */
export function authHeader(c: WordPressConfig): string {
  return 'Basic ' + Buffer.from(`${c.user}:${c.appPassword}`, 'utf8').toString('base64');
}
