const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCatalogueItem } = require('../.test-build/catalogue/parse.js');
const { checkCompatibility } = require('../.test-build/catalogue/compat.js');
const { catalogueState } = require('../.test-build/catalogue/source.js');
const { WordPressClient } = require('../.test-build/wordpress/client.js');
const { toWpOrder } = require('../.test-build/wordpress/mapping.js');
const legacyMap = require('../src/data/catalogue-legacy-map.json');
const products = require('../src/data/products.json').filter((p) => p.id.startsWith('agro-'));

const base = { code: 'MA-C-005', name: 'Orange', commercialStatus: 'commande_directe', route: 'order', availability: 'disponible', availabilityNote: '', origin: '', grade: '', pack: { unit: 'sac', qty: '25', contentUnit: 'kg', label: '' }, minOrderQty: 2, priceFcfa: 12500, tiers: [], categories: [{ slug: 'agrumes', name: 'Agrumes', family: 'Fruits' }] };

test('parse : champ privé ou inconnu jamais recopié', () => {
  const it = parseCatalogueItem({ ...base, purchase_price_fcfa: 8000, supplier: 'X', margin: 20, internal_notes: 'secret', tiers: [{ minQty: 10, unitPriceFcfa: 1 }] });
  const json = JSON.stringify(it);
  for (const leak of ['8000', 'supplier', 'secret', 'margin', 'purchase', 'tiers']) assert.ok(!json.includes(leak), leak);
  assert.equal(it.priceFcfa, 12500);
});

test('parse : prix jamais 0, négatif ou décimal ; route dégradée vers le devis', () => {
  for (const p of [0, -5, 12.5, '12500', null, undefined]) {
    const it = parseCatalogueItem({ ...base, priceFcfa: p });
    assert.equal(it.priceFcfa, null, String(p));
    assert.equal(it.route, 'quote', String(p));
  }
});

test('parse : prix ignoré hors route « order »', () => {
  assert.equal(parseCatalogueItem({ ...base, route: 'quote', commercialStatus: 'prix_sur_demande' }).priceFcfa, null);
  assert.equal(parseCatalogueItem({ ...base, route: 'none', commercialStatus: 'indisponible' }).priceFcfa, null);
});

test('parse : route « order » incohérente avec le statut -> devis, jamais achetable', () => {
  const it = parseCatalogueItem({ ...base, commercialStatus: 'prix_sur_demande', route: 'order' });
  assert.equal(it.route, 'quote');
  assert.equal(it.priceFcfa, null);
});

test('parse : entrées invalides écartées', () => {
  for (const bad of [null, 'x', [], {}, { ...base, code: 'MA-C-5' }, { ...base, name: '' }, { ...base, route: 'zzz' }, { ...base, commercialStatus: 'zzz' }]) assert.equal(parseCatalogueItem(bad), null);
});

test('catalogue désactivé par défaut et sans configuration valide', () => {
  assert.equal(catalogueState({}), 'disabled');
  assert.equal(catalogueState({ CATALOGUE_SOURCE: 'json' }), 'disabled');
  assert.equal(catalogueState({ CATALOGUE_SOURCE: 'wordpress' }), 'unconfigured');
  assert.equal(catalogueState({ CATALOGUE_SOURCE: 'wordpress', WP_INTEGRATION_ENABLED: '1', WP_API_BASE_URL: 'https://x.example.com', WP_API_USER: 'u', WP_API_APP_PASSWORD: 'p' }), 'ready');
  assert.equal(catalogueState({ CATALOGUE_SOURCE: 'wordpress', VERCEL_ENV: 'production', WP_INTEGRATION_ENABLED: '1', WP_API_BASE_URL: 'https://x.example.com', WP_API_USER: 'u', WP_API_APP_PASSWORD: 'p' }), 'unconfigured');
});

const cfg = { baseUrl: 'https://wp.example.com', apiPath: '/wp-json/massassi/v1', user: 'u', appPassword: 'p', timeoutMs: 1000, retries: 0 };
const res = (status, body) => ({ status, ok: status < 300, json: async () => body });

test('client : pagination, filtrage des entrées hors contrat, aucune redirection suivie', async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, redirect: init.redirect });
    return res(200, { items: [base, { code: 'bad' }, { ...base, code: 'MA-C-006', name: 'Citron', purchase_price_fcfa: 1 }], total: 3, categories: [{ slug: 'a', name: 'A', family: 'F' }, { slug: '' }] });
  };
  const c = await new WordPressClient(cfg, { fetch }).getCatalogue();
  assert.equal(c.items.length, 2);
  assert.equal(c.categories.length, 1);
  assert.equal(calls[0].redirect, 'manual');
  assert.ok(calls[0].url.endsWith('/catalogue?page=1&per_page=100'));
  assert.ok(!JSON.stringify(c).includes('purchase'));
});

test('client : fiche inconnue -> null ; code invalide sans appel réseau', async () => {
  let n = 0;
  const fetch = async () => { n++; return res(404, { code: 'massassi_not_found' }); };
  const c = new WordPressClient(cfg, { fetch });
  assert.equal(await c.getCatalogueItem('MA-C-999'), null);
  assert.equal(await c.getCatalogueItem('../etc'), null);
  assert.equal(n, 1);
});

test('mapping commande : catalogCode transmis seulement si valide ; lignes historiques inchangées', () => {
  const line = { variantId: 'v', sku: 's', name: 'n', pack: 'p', unitPrice: 1, qty: 1, lineTotal: 1 };
  const order = (l) => toWpOrder({ customer: { firstName: 'a', lastName: 'b', company: '', phone: '1', email: '', profile: 'x' }, fulfilment: 'retrait', deliveryPlace: '', notes: '', couponCode: '', termsAcceptedAt: 'x', lines: [l], subtotalFcfa: 1 });
  assert.deepEqual(Object.keys(order(line).lines[0]), ['variantId', 'sku', 'name', 'pack', 'unitPrice', 'qty', 'lineTotal']);
  assert.equal(order({ ...line, catalogCode: 'MA-C-005' }).lines[0].catalogCode, 'MA-C-005');
  assert.equal('catalogCode' in order({ ...line, catalogCode: 'oups' }).lines[0], false);
});

test('compatibilité : les 19 produits historiques ont une fiche, aucune publiée -> bascule bloquée', () => {
  const r = checkCompatibility(products, legacyMap, []);
  assert.equal(r.legacyCount, 19);
  assert.deepEqual(r.withoutRecord, []);
  assert.equal(r.notPublished.length, 19);
  assert.equal(r.safeToSwitch, false);
});

test('compatibilité : écart de prix détecté', () => {
  const orange = products.find((p) => p.id === 'agro-orange');
  const published = [{ ...parseCatalogueItem(base), priceFcfa: 99999, route: 'order' }];
  const r = checkCompatibility([orange], legacyMap, published);
  assert.deepEqual(r.priceMismatch, ['agro-orange']);
  const ok = checkCompatibility([orange], legacyMap, [{ ...parseCatalogueItem(base), priceFcfa: orange.variants[0].price, route: 'order' }]);
  assert.deepEqual(ok.priceMismatch, []);
  assert.equal(ok.safeToSwitch, true);
});

test('la carte des identifiants historiques ne contient que des codes valides et connus', () => {
  for (const [id, code] of Object.entries(legacyMap)) {
    assert.match(code, /^MA-C-\d{3}$/);
    assert.ok(products.some((p) => p.id === id), id);
  }
});

test('W5.3 parse : résumé, description et image publics, sans HTML exécutable ni schéma non https', () => {
  const ok = parseCatalogueItem({ ...base, summary: 'Résumé', description: 'Texte', image: { url: 'https://cdn.example.test/a.webp', alt: 'Orange', width: 800, height: 600 } });
  assert.equal(ok.summary, 'Résumé');
  assert.deepEqual(ok.image, { url: 'https://cdn.example.test/a.webp', alt: 'Orange', caption: '', width: 800, height: 600 });
  for (const url of ['http://x.test/a.webp', 'javascript:alert(1)', 'data:image/png;base64,AA', '//x.test/a.webp', 'https://x.test/a b']) {
    assert.equal(parseCatalogueItem({ ...base, image: { url } }).image, null, url);
  }
  const none = parseCatalogueItem(base);
  assert.equal(none.image, null);
  assert.equal(none.summary, '');
  assert.equal(none.description, '');
});
