import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

const toolRoot = process.env.MASSASSI_BROWSER_ROOT;
const output = process.env.MASSASSI_CAPTURE_DIR;
assert.ok(toolRoot && output, 'Set browser tool and capture directories');
const { chromium } = createRequire(toolRoot + '/package.json')('playwright');
const base = 'http://127.0.0.1:4321';
await mkdir(output, { recursive: true });
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '4321'], { stdio: 'inherit' });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (server.exitCode !== null) throw new Error('Server exited');
    try {
      if ((await fetch(base + '/api/grocery-products', { signal: AbortSignal.timeout(1000) })).ok) { ready = true; break; }
    } catch { /* Wait for startup. */ }
    await delay(500);
  }
  assert.ok(ready, 'Server did not start');
  const catalogue = await (await fetch(base + '/api/grocery-products?limit=100')).json();
  const first = catalogue.products[0];
  assert.ok(first);
  const routes = [
    ['/grocery/services','services'], ['/grocery/commande','commande'], ['/grocery/devis','devis'], ['/grocery/conditions-commande','conditions'],
    ['/home/grocery-shop', 'accueil'],
    ['/grocery/shop', 'catalogue'],
    ['/grocery/about', 'a-propos'],
    ['/grocery/contact', 'contact'],
    ['/grocery/partners', 'partenaires'],
    ['/grocery/blog', 'actus'],
    ['/grocery/recruitment', 'recrutement'],
    ['/grocery/product/' + first.slug, 'produit'],
    ['/cart', 'panier'],
    ['/login', 'connexion'],
    ['/register', 'inscription'],
    ['/reset-password', 'mot-de-passe'],
  ];
  const errors = [];
  const failures = [];
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  for (const width of [360, 390, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', (error) => errors.push(width + ': ' + error.message));
    for (const [route, name] of routes) {
      try {
        const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200, route);
        await page.locator('main').waitFor({ state: 'visible' });
        if (name === 'accueil') { await page.locator('header.nutrition-professional-header').waitFor({state:'visible'}); await page.locator('.massassi-hero-v2').waitFor({state:'visible'}); assert.equal(await page.locator('img[src="/massassi/heroHomeM.jpg"]').count(),0); await page.getByRole('region',{name:'Nos engagements professionnels'}).waitFor({state:'visible'}); await page.getByRole('heading',{name:'Du fournisseur à votre commande'}).waitFor({state:'visible'}); assert.ok(await page.locator('.massassi-hero-v2').evaluate(el=>el.nextElementSibling?.classList.contains('gf-section'))); }
        if (name === 'a-propos') await page.getByRole('heading', {name:'Une offre pour chaque professionnel'}).waitFor({state:'visible'});
        if (name === 'partenaires') await page.getByRole('heading', { name: 'Fournisseurs et partenaires', exact: true }).waitFor({ state: 'visible' });
        if (name === 'actus') await page.getByRole('heading', { name: 'Actualités', exact: true }).waitFor({ state: 'visible' });
        if (name === 'recrutement') await page.getByRole('heading', { name: 'Recrutement', exact: true }).waitFor({ state: 'visible' });
        if (name === 'contact') assert.ok(await page.getByRole('button', {name:'Copier mon brouillon'}).isDisabled());
        assert.match(response.headers()['x-robots-tag'] ?? '', /noindex/);
        if (name === 'catalogue') await page.locator('.gfp-card').first().waitFor({ state: 'visible' });
        if (name === 'produit') await page.getByText('Tarif à confirmer', { exact: true }).first().waitFor({ state: 'visible' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(600);
        if ([390, 1280].includes(width)) await page.screenshot({ path: output + '/' + width + '-' + name + '.png', fullPage: true, animations: 'disabled' });
        const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
        assert.ok(dimensions.content <= dimensions.viewport + 2, JSON.stringify(dimensions));
        console.log('PASS viewport ' + width + ' ' + route);
      } catch (error) {
        failures.push(width + ' ' + route + ': ' + error.message);
        console.error('FAIL viewport ' + width + ' ' + route + ': ' + error.message);
      }
    }
    try {
      await page.goto(base + '/grocery/shop?q=' + encodeURIComponent(first.name));
      await page.locator('.gfp-card').first().waitFor({ state: 'visible' });
      await page.locator('.gfp-card-name').filter({ hasText: first.name }).first().click();
      await page.getByRole('button', { name: 'Commande indisponible', exact: true }).waitFor({ state: 'visible' });
      assert.ok(await page.getByRole('button', { name: 'Commande indisponible', exact: true }).isDisabled());
      await page.goto(base + '/login');
      assert.ok(await page.getByRole('button', { name: 'Connexion indisponible' }).isDisabled());
      await page.goto(base + '/register');
      assert.ok(await page.getByRole('button', { name: 'Inscription indisponible' }).isDisabled());
      console.log('PASS preview guards ' + width);
      await page.goto(base + '/home/grocery-shop');
      const faq = page.getByRole('button', {name:'MASSASSI-AGRO assure-t-elle la livraison ?'});
      await faq.waitFor({state:'visible'});
      await faq.click();
      assert.equal(await faq.getAttribute('aria-expanded'),'true');
      await faq.click();
      assert.equal(await faq.getAttribute('aria-expanded'),'false');
      await page.getByRole('link',{name:'Découvrir notre offre',exact:true}).click();
      await page.waitForURL('**/grocery/about#offres');
      await page.getByRole('heading',{name:'Comment fonctionneront les commandes groupées ?'}).waitFor({state:'visible'});
      for (const label of ['Grands acheteurs','Grossistes et distributeurs','Revendeurs et détaillants']) {
        await page.getByRole('heading',{name:label,exact:true}).waitFor({state:'visible'});
      }
      await page.goto(base + '/grocery/contact');
      assert.ok(await page.getByRole('button',{name:'Copier mon brouillon'}).isDisabled());
      assert.equal(await page.locator('main iframe').count(),0);
      assert.doesNotMatch(await page.locator('main').innerText(),/ambaz\.com|SAN FRANCISCO|555-FRESH/);
      console.log('PASS public content and navigation ' + width);
    } catch (error) {
      failures.push(width + ' interactions: ' + error.message);
      console.error('FAIL interactions ' + width + ': ' + error.message);
    }
    await page.close();
  }
  assert.deepEqual({ failures, errors }, { failures: [], errors: [] });
  console.log('AMBAZ BROWSER PASS: 48 viewport checks, 4 preview guard flows, 4 public content flows');
} finally {
  if (browser) await browser.close();
  server.kill();
}
