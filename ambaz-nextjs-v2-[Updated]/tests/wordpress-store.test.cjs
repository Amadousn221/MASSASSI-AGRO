const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { toWpOrder, toWpQuote } = require('../.test-build/wordpress/mapping.js');
const { WordPressStore } = require('../.test-build/store/wordpress-store.js');
const { WordPressClient } = require('../.test-build/wordpress/client.js');
const { saveRecord, getStore } = require('../.test-build/store/index.js');

const order = () => ({
  ref: 'C-261219-LOCAL1', createdAt: '2026-12-19T10:00:00.000Z', status: 'a_confirmer',
  customer: { firstName: 'Awa', lastName: 'Test', company: 'Resto Test', phone: '+221 77 000 00 00', email: 'awa@example.test', profile: 'hotel' },
  fulfilment: 'retrait', deliveryPlace: '', notes: 'RAS', couponCode: '', termsAcceptedAt: '2026-12-19T10:00:00.000Z',
  lines: [{ variantId: 'v1', sku: 'S-1', name: 'Tomate', pack: 'Caisse 5 kg', unitPrice: 3500, qty: 2, lineTotal: 7000, image: 'x.png', costPrice: 1 }],
  subtotalFcfa: 7000, mention: 'texte interne', idempotencyKey: 'zzz', extra: 'ne doit pas partir',
});
const quote = () => ({
  ref: 'D-261219-LOCAL1', createdAt: '2026-12-19T10:00:00.000Z', status: 'demande_recue', version: 1, source: 'panier', idempotencyKey: 'k',
  customer: { name: 'Moussa', company: 'Boutique', phone: '770000000', email: '', profile: 'grossiste' },
  need: 'regulier', fulfilment: 'transport', deliveryPlace: 'Dakar', desiredDate: '2027-01-15', offCatalogNeed: '', message: '', orderNote: '', couponCode: '',
  lines: [], indicativeTotalFcfa: 0, manualReview: ['regles_commerciales_non_validees'], mention: 'texte interne',
});

test('commande : liste blanche du contrat, rien de plus', () => {
  const p = toWpOrder(order());
  assert.deepEqual(Object.keys(p).sort(), ['couponCode', 'customer', 'deliveryPlace', 'fulfilment', 'lines', 'notes', 'subtotalFcfa', 'termsAccepted']);
  assert.equal(p.termsAccepted, true);
  assert.deepEqual(Object.keys(p.lines[0]).sort(), ['lineTotal', 'name', 'pack', 'qty', 'sku', 'unitPrice', 'variantId']);
  assert.ok(!/ref|status|mention|idempotency|extra|cost|image/i.test(JSON.stringify(Object.keys(p)) + JSON.stringify(Object.keys(p.lines[0]))));
});
test('commande sans acceptation datée : termsAccepted faux (WordPress refusera)', () => {
  assert.equal(toWpOrder({ ...order(), termsAcceptedAt: '' }).termsAccepted, false);
});
test('devis : liste blanche du contrat', () => {
  const p = toWpQuote(quote());
  assert.deepEqual(Object.keys(p).sort(), ['couponCode', 'customer', 'deliveryPlace', 'desiredDate', 'fulfilment', 'indicativeTotalFcfa', 'lines', 'manualReview', 'message', 'need', 'offCatalogNeed', 'orderNote', 'source']);
  assert.equal(p.customer.profile, 'grossiste');
});

const wpOk = (ref = 'C-261219-ABC123', replayed = false) => new Response(JSON.stringify({ ref, status: 'a_confirmer', replayed }), { status: replayed ? 200 : 201 });
const storeWith = (handler) => {
  const calls = [];
  const client = new WordPressClient({ baseUrl: 'https://b.exemple.com', apiPath: '/wp-json/massassi/v1', user: 'u', appPassword: 'p', timeoutMs: 1000, retries: 0 }, {
    fetch: async (url, init) => { calls.push({ url, init }); return handler(calls.length); }, sleep: async () => {},
  });
  return { store: new WordPressStore(client), calls };
};

test('référence : celle de WordPress remplace la référence provisoire', async () => {
  const { store } = storeWith(() => wpOk('C-261219-WP0001'));
  const r = await store.create('order', order(), 'a'.repeat(36));
  assert.equal(r.ref, 'C-261219-WP0001'); assert.equal(r.replayed, false);
});
test('doublon : même clé de formulaire et même contenu -> même clé envoyée ; contenu modifié -> autre clé', async () => {
  const { store, calls } = storeWith(() => wpOk());
  await store.create('order', order(), 'a'.repeat(36));
  await store.create('order', { ...order(), ref: 'C-261219-OTHER1' }, 'a'.repeat(36)); // référence provisoire différente, même contenu
  await store.create('order', { ...order(), notes: 'modifié' }, 'a'.repeat(36));
  const keys = calls.map((c) => c.init.headers['Idempotency-Key']);
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[0], keys[2]);
  for (const k of keys) assert.match(k, /^[A-Za-z0-9-]{16,64}$/);
});
test('sans clé de formulaire : clé dérivée valide', async () => {
  const { store, calls } = storeWith(() => wpOk());
  await store.create('quote', quote());
  assert.match(calls[0].init.headers['Idempotency-Key'], /^[A-Za-z0-9-]{16,64}$/);
});

/* --- saveRecord : mode strict, aucun repli --- */
const withEnv = async (env, fn) => {
  const saved = { ...process.env };
  for (const k of Object.keys(process.env)) if (/^(STORE_DRIVER|WP_|ORDERS_DIR|VERCEL_ENV)/.test(k)) delete process.env[k];
  Object.assign(process.env, env);
  try { return await fn(); } finally { for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]; Object.assign(process.env, saved); }
};
const WP_ENV = { STORE_DRIVER: 'wordpress', WP_INTEGRATION_ENABLED: '1', WP_API_BASE_URL: 'https://b.exemple.com', WP_API_USER: 'u', WP_API_APP_PASSWORD: 'p', WP_API_RETRIES: '0' };

test('driver wordpress désactivé : erreur explicite, AUCUN fichier JSON écrit', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w4-'));
  await withEnv({ STORE_DRIVER: 'wordpress', ORDERS_DIR: dir }, async () => {
    const r = await saveRecord('order', order(), 'k'.repeat(20));
    assert.equal(r.stored, false); assert.equal(r.strict, true); assert.equal(r.reason, 'not_configured');
    assert.throws(() => getStore(), /indisponible/);
  });
  assert.deepEqual(fs.readdirSync(dir), []);
});
test('driver wordpress en échec (503) : non enregistré, strict, réessai possible, AUCUN fichier JSON', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w4-'));
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response('{}', { status: 503 });
  try {
    await withEnv({ ...WP_ENV, ORDERS_DIR: dir }, async () => {
      const r = await saveRecord('quote', quote(), 'k'.repeat(20));
      assert.equal(r.stored, false); assert.equal(r.strict, true); assert.equal(r.reason, 'failed'); assert.equal(r.retryable, true);
      assert.ok(!/b\.exemple|u:p|Basic/.test(r.detail));
    });
  } finally { globalThis.fetch = real; }
  assert.deepEqual(fs.readdirSync(dir), []);
});
test('driver wordpress : succès, référence de WordPress', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => wpOk('D-261219-WP0002');
  try {
    await withEnv(WP_ENV, async () => {
      const r = await saveRecord('quote', quote(), 'k'.repeat(20));
      assert.equal(r.stored, true); assert.equal(r.ref, 'D-261219-WP0002'); assert.equal(r.driver, 'wordpress');
    });
  } finally { globalThis.fetch = real; }
});
test('driver json (défaut) : comportement historique conservé, non strict', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w4-'));
  await withEnv({ ORDERS_DIR: dir }, async () => {
    const r = await saveRecord('order', order(), 'k'.repeat(20));
    assert.equal(r.stored, true); assert.equal(r.driver, 'json'); assert.equal(r.ref, 'C-261219-LOCAL1');
    const again = await saveRecord('order', { ...order(), ref: 'C-261219-LOCAL2' }, 'k'.repeat(20));
    assert.equal(again.stored && again.replayed, true);
  });
});
