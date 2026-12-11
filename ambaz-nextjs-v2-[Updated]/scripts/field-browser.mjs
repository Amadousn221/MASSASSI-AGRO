import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(process.env.MASSASSI_BROWSER_ROOT + '/package.json')('playwright');
const origin = process.env.FIELD_URL || 'http://127.0.0.1:3028';
const output = process.env.MASSASSI_CAPTURE_DIR;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [],
  links = new Set(),
  results = [];
try {
  const ctx = await browser.newContext({
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 360));
  });
  const products = (await (await fetch(origin + '/api/grocery-products?limit=100')).json()).products;
  const routes = [
    '/home/grocery-shop',
    '/grocery/shop',
    '/grocery/product/' + products[0].slug,
    ...[
      'contact',
      'about',
      'partners',
      'professionnels',
      'restauration',
      'livraison',
      'faq',
      'blog',
      'recruitment',
      'mentions-legales',
      'privacy-policy',
      'terms-of-service',
      'cookies',
    ].map((x) => '/grocery/' + x),
    '/cart',
    '/login',
    '/register',
    '/reset-password',
  ];
  for (const route of routes) {
    const response = await page.goto(origin + route, { waitUntil: 'load', timeout: 120000 });
    assert.equal(response.status(), 200, route);
    if (route.endsWith('shop')) await page.locator('.gfp-card').first().waitFor();
    if (route.includes('/product/')) await page.locator('.pdp-info-title').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
    const id = route.split('/').pop();
    for (const width of [390, 1440, 360, 430, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 960 });
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      const checks = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        h1: document.querySelectorAll('main h1').length,
        spill: [
          ...document.querySelectorAll('main h1,main h2, main p, main a, footer a,header a,main button'),
        ]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return (
              b.width &&
              (b.x < -2 || b.right > innerWidth + 2) &&
              !e.closest('[aria-hidden=true],[inert]')
            );
          })
          .map((e) => e.innerText)
          .slice(0, 5),
      }));
      if (checks.width > width + 2 || checks.spill.length || checks.h1 !== 1)
        console.log('REVIEW', route, width, checks);
      results.push({ route, ...checks, viewport: width });
      if (id === 'grocery-shop' && [390,1440].includes(width)) await page.screenshot({path: output + '/accueil-ecran-' + width + '.png',animations:'disabled'});
      if ([390, 1440].includes(width))
        await page.screenshot({
          path: output + '/' + id + '-' + width + '.png',
          fullPage: true, style: 'body{position:relative} .mbn-bar{position:absolute!important}',
          animations: 'disabled',
        });
    }
    for (const link of await page
      .locator('main a,footer a,header a')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href'))))
      links.add(link);
    console.log('8 widths', route);
    if (process.env.FIELD_QUICK) break;
  }
  if (!process.env.FIELD_QUICK) {
    for (const href of links) {
      assert.ok(href && href !== '#', href);
      const url = new URL(href, origin);
      if (url.origin !== origin) continue;
      const res = await fetch(url);
      assert.equal(res.status, 200, href);
      if (url.hash) assert.ok((await res.text()).includes('id="' + url.hash.slice(1) + '"'), href);
    }
    console.log('links', links.size);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin + '/home/grocery-shop');
    await page.locator('.gfp-card').first().waitFor();
    const btn = (name) => page.getByRole('button', { name, exact: true }).first();
    await btn('Fruits').click();
    await page.locator('.gfp-card').first().waitFor();
    assert.equal(await btn('Fruits').getAttribute('aria-pressed'), 'true');
    const question = btn('Comment fonctionnent les livraisons groupées ?');
    await question.press('Enter');
    assert.equal(await question.getAttribute('aria-expanded'), 'true');
    await question.press('Space');
    assert.equal(await question.getAttribute('aria-expanded'), 'false');
    await page.locator('header').getByRole('button', { name: 'Ouvrir le menu' }).click();
    await btn('Catégories').click();
    await page.getByRole('link', { name: 'Légumes', exact: true }).first().click();
    await page.waitForURL('**/grocery/shop?category=Vegetables');
    await page.locator('.gfp-card-name').first().click();
    await page.locator('.pdp-info-title').waitFor();
    await btn('Augmenter la quantité').click();
    await page.getByText('Préparer une demande pour ce produit').click();
    const message = page.getByLabel('Produits, volumes et précisions');
    assert.match(await message.inputValue(), /2 ×/);
    await btn('Copier mon brouillon').click();
    await page.getByText('Brouillon copié. Aucun envoi effectué.').waitFor();
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes(await message.inputValue()),
    );
    await page.goto(origin + '/grocery/restauration');
    await page.getByLabel('Nombre de couverts').fill('40');
    await page.getByLabel('Grammes par portion').fill('125');
    await page.getByText('Besoin brut • 5 kg').waitFor();
    console.log('interactions OK');
  }
} finally {
  await writeFile(
    output + '/audit.json',
    JSON.stringify({ results, links: [...links], errors }, null, 2),
  );
  console.log('console', errors.length, [...new Set(errors)].slice(0, 4));
  await browser.close();
}
assert.deepEqual(errors, []);
assert.ok(results.every((r) => r.width <= r.viewport + 2 && !r.spill.length && r.h1 === 1));
