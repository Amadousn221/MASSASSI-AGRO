/* Tests du stockage et de la demande de devis. Lancer : npm run test:rules (compile les modules puis node --test). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { JsonFileStore } = require('../.test-build/store/json-store.js');
const { getStore, isValidIdempotencyKey, StoreUnavailableError } = require('../.test-build/store/index.js');
const { validateQuote } = require('../.test-build/quote.js');
const { buildQuoteRequest, quoteText, newQuoteRef, QUOTE_STATUSES } = require('../.test-build/quote-request.js');
const { priceCart } = require('../.test-build/cart-pricing.js');

const catalog = [
  { id: 'p1', slug: 'oignons', name: 'Oignons', category: 'Légumes', image: '/x.webp', alt: '', order: 0,
    variants: [{ id: 'v1', label: 'Sac de 25 Kg (1er choix)', price: 12500, sku: 'MA-01-1' }] },
];

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'massassi-store-'));
const rec = (ref) => ({ ref, createdAt: '2026-12-19T10:00:00.000Z', hello: 'x' });
const KEY = 'aaaaaaaa-bbbb-cccc-dddd-000000000001';

const valid = {
  name: 'Awa Diop', company: 'Diop Frais', phone: '77 123 45 67', email: '', profile: 'grossiste', need: 'ponctuel',
  fulfilment: 'retrait', deliveryPlace: '', desiredDate: '', other: '', message: '',
};

/* ── Stockage ── */

test('le store JSON crée puis relit un devis, rangé dans devis/', async () => {
  const dir = tmp();
  const s = new JsonFileStore(dir);
  const r = await s.create('quote', rec('D-261219-AAAAAA'));
  assert.deepEqual(r, { ref: 'D-261219-AAAAAA', replayed: false });
  assert.ok(fs.existsSync(path.join(dir, 'devis', 'D-261219-AAAAAA.json')));
  assert.equal((await s.get('quote', 'D-261219-AAAAAA')).hello, 'x');
  assert.equal(await s.get('quote', 'D-000000-ZZZZZZ'), null);
});

test('les commandes restent à la racine du dossier (compatibilité avec les fichiers existants)', async () => {
  const dir = tmp();
  await new JsonFileStore(dir).create('order', rec('C-261219-AAAAAA'));
  assert.ok(fs.existsSync(path.join(dir, 'C-261219-AAAAAA.json')));
});

test('même clé d’idempotence : une seule demande, la référence d’origine est rendue', async () => {
  const dir = tmp();
  const s = new JsonFileStore(dir);
  const a = await s.create('quote', rec('D-261219-AAAAAA'), KEY);
  const b = await s.create('quote', rec('D-261219-BBBBBB'), KEY);
  assert.equal(a.replayed, false);
  assert.deepEqual(b, { ref: 'D-261219-AAAAAA', replayed: true });
  assert.deepEqual(fs.readdirSync(path.join(dir, 'devis')), ['D-261219-AAAAAA.json']);
});

test('double clic simultané : exactement une création', async () => {
  const dir = tmp();
  const s = new JsonFileStore(dir);
  const results = await Promise.all(Array.from({ length: 8 }, (_, i) => s.create('quote', rec(`D-261219-C0000${i}`), KEY)));
  assert.equal(results.filter((r) => !r.replayed).length, 1);
  assert.equal(new Set(results.map((r) => r.ref)).size, 1);
  assert.equal(fs.readdirSync(path.join(dir, 'devis')).length, 1);
});

test('un enregistrement n’est jamais écrasé, même sans clé', async () => {
  const dir = tmp();
  const s = new JsonFileStore(dir);
  await s.create('quote', rec('D-261219-AAAAAA'));
  await assert.rejects(() => s.create('quote', { ...rec('D-261219-AAAAAA'), hello: 'autre' }), { code: 'EEXIST' });
  assert.equal((await s.get('quote', 'D-261219-AAAAAA')).hello, 'x');
});

test('écriture en échec : la clé est libérée et reste utilisable', async () => {
  const dir = tmp();
  const s = new JsonFileStore(dir);
  await s.create('quote', rec('D-261219-AAAAAA')); // occupe la référence
  await assert.rejects(() => s.create('quote', rec('D-261219-AAAAAA'), KEY), { code: 'EEXIST' });
  const retry = await s.create('quote', rec('D-261219-BBBBBB'), KEY);
  assert.deepEqual(retry, { ref: 'D-261219-BBBBBB', replayed: false });
});

test('référence hors format refusée (pas de sortie du dossier)', async () => {
  const s = new JsonFileStore(tmp());
  await assert.rejects(() => s.create('quote', rec('../evil')), /invalid_ref/);
  await assert.rejects(() => s.get('quote', '..\\evil'), /invalid_ref/);
});

test('clé d’idempotence : format accepté', () => {
  assert.equal(isValidIdempotencyKey(KEY), true);
  for (const k of ['', 'court', 'a'.repeat(65), 'avec espace aaaaaaaaaaaa', '../../etc/passwdxxxxx', 42, null, undefined]) assert.equal(isValidIdempotencyKey(k), false, String(k));
});

test('getStore : json en dev, rien en production sans dossier, WordPress pas encore raccordé', () => {
  const keep = { ...process.env };
  try {
    delete process.env.STORE_DRIVER;
    process.env.ORDERS_DIR = tmp();
    assert.equal(getStore().name, 'json');
    delete process.env.ORDERS_DIR;
    process.env.NODE_ENV = 'production';
    assert.equal(getStore(), null);
    process.env.STORE_DRIVER = 'wordpress';
    assert.throws(() => getStore(), StoreUnavailableError);
    process.env.STORE_DRIVER = 'supabase';
    assert.throws(() => getStore(), StoreUnavailableError);
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in keep)) delete process.env[k];
    Object.assign(process.env, keep);
  }
});

/* ── Validation du formulaire de devis ── */

const today = new Date('2026-12-19T09:00:00Z');

test('demande valide : retrait sans adresse, e-mail et date facultatifs', () => {
  assert.deepEqual(validateQuote(valid, 0, today), {});
});

test('transport : zone ou adresse obligatoire', () => {
  assert.ok(validateQuote({ ...valid, fulfilment: 'transport' }, 0, today).deliveryPlace);
  assert.deepEqual(validateQuote({ ...valid, fulfilment: 'transport', deliveryPlace: 'Dakar, Thiaroye' }, 0, today), {});
});

test('date souhaitée : format, passé et horizon d’un an', () => {
  assert.ok(validateQuote({ ...valid, desiredDate: '19/12/2026' }, 0, today).desiredDate);
  assert.ok(validateQuote({ ...valid, desiredDate: '2026-12-18' }, 0, today).desiredDate);
  assert.ok(validateQuote({ ...valid, desiredDate: '2028-01-01' }, 0, today).desiredDate);
  assert.deepEqual(validateQuote({ ...valid, desiredDate: '2026-12-19' }, 0, today), {});
  assert.deepEqual(validateQuote({ ...valid, desiredDate: '2027-03-01' }, 0, today), {});
});

test('champs invalides : activité, besoin, modalité, téléphone', () => {
  const e = validateQuote({ ...valid, profile: 'x', need: 'x', fulfilment: 'x', phone: '12' }, 0, today);
  for (const k of ['profile', 'need', 'fulfilment', 'phone']) assert.ok(e[k], k);
});

/* ── Enregistrement de la demande ── */

test('lignes figées aux prix du catalogue serveur, jamais ceux du navigateur', () => {
  const cart = priceCart([{ variantId: 'v1', qty: 4, price: 1 }], catalog);
  const q = buildQuoteRequest('D-261219-AAAAAA', valid, cart, { orderNote: '', couponCode: '', idempotencyKey: KEY }, today);
  assert.equal(q.lines[0].unitPrice, 12500);
  assert.equal(q.lines[0].lineTotal, 50000);
  assert.equal(q.indicativeTotalFcfa, 50000);
  assert.equal(q.status, 'demande_recue');
  assert.equal(q.version, 1);
  assert.equal(q.source, 'panier');
});

test('phase 1 : toute demande part en traitement manuel, aucune offre automatique', () => {
  const cart = priceCart([{ variantId: 'v1', qty: 4 }], catalog);
  const q = buildQuoteRequest('D-261219-AAAAAA', valid, cart, { orderNote: '', couponCode: '', idempotencyKey: null }, today);
  assert.deepEqual(q.manualReview, ['regles_commerciales_non_validees']);
});

test('hors catalogue, produit retiré, aucun produit : motifs de revue manuelle', () => {
  const cart = priceCart([{ variantId: 'v1', qty: 1 }, { variantId: 'zzz', qty: 1 }], catalog);
  const q = buildQuoteRequest('D-261219-AAAAAA', { ...valid, other: '2 tonnes de mangues' }, cart, { orderNote: '', couponCode: '', idempotencyKey: null }, today);
  assert.ok(q.manualReview.includes('besoin_hors_catalogue'));
  assert.ok(q.manualReview.includes('produit_indisponible'));
  assert.equal(q.lines.length, 1); // la ligne valide est conservée

  const empty = buildQuoteRequest('D-261219-AAAAAA', valid, priceCart([], catalog), { orderNote: '', couponCode: '', idempotencyKey: null }, today);
  assert.ok(empty.manualReview.includes('aucun_produit_catalogue'));
  assert.equal(empty.source, 'formulaire');
});

test('confidentialité : ni coût, ni marge dans l’enregistrement ni dans le texte envoyé', () => {
  const cart = priceCart([{ variantId: 'v1', qty: 4 }], catalog);
  const q = buildQuoteRequest('D-261219-AAAAAA', valid, cart, { orderNote: '', couponCode: '', idempotencyKey: KEY }, today);
  const blob = JSON.stringify(q) + quoteText(q);
  assert.doesNotMatch(blob, /marge|margin|cost|co[uû]t d.achat|fournisseur/i);
});

test('le texte rappelle qu’un devis n’est pas une commande ferme', () => {
  const q = buildQuoteRequest('D-261219-AAAAAA', valid, priceCart([], catalog), { orderNote: '', couponCode: '', idempotencyKey: null }, today);
  assert.match(quoteText(q), /pas une commande ferme/);
});

test('références D-AAMMJJ-XXXXXX uniques ; cycle de vie complet déclaré', () => {
  const refs = new Set(Array.from({ length: 200 }, () => newQuoteRef(today)));
  assert.equal(refs.size, 200);
  for (const r of refs) assert.match(r, /^D-261219-[0-9A-F]{6}$/);
  assert.deepEqual([...QUOTE_STATUSES], ['demande_recue', 'en_analyse', 'devis_emis', 'accepte', 'converti', 'refuse', 'expire', 'annule']);
});
