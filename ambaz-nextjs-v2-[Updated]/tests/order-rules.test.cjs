/* Tests des règles de commande. Lancer : npm run test:rules (compile les 3 modules puis node --test). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { priceCart, hasBlockingProblem } = require('../.test-build/cart-pricing.js');
const { evaluateRules, unitPriceFor, ORDER_RULES } = require('../.test-build/order-rules.js');
const { validateCheckout } = require('../.test-build/checkout.js');

const catalog = [
  { id: 'p1', slug: 'oignons', name: 'Oignons', category: 'Légumes', image: '/x.webp', alt: '', order: 0,
    variants: [{ id: 'v1', label: 'Sac de 25 Kg (1er choix)', price: 12500, sku: 'MA-01-1' }, { id: 'v2', label: 'Sac de 25 Kg (2ème choix)', price: 10500, sku: 'MA-01-2' }] },
  { id: 'p2', slug: 'miel', name: 'Miel', category: 'Épicerie', image: '/y.webp', alt: '', order: 1, variants: [{ id: 'v3', label: 'Bouteille 1 L', price: 4500, sku: 'MA-21' }] },
];

test('prix, libellés et SKU viennent du catalogue, pas du navigateur', () => {
  const c = priceCart([{ variantId: 'v1', qty: 3 }, { variantId: 'v3', qty: 2 }], catalog);
  assert.equal(c.subtotal, 12500 * 3 + 4500 * 2);
  assert.equal(c.lines[0].name, 'Oignons');
  assert.equal(c.lines[0].sku, 'MA-01-1');
  assert.equal(hasBlockingProblem(c), false);
});

test('variante inconnue ou retirée : bloquante, jamais ignorée en silence', () => {
  const c = priceCart([{ variantId: 'v1', qty: 1 }, { variantId: 'zzz', qty: 1 }], catalog);
  assert.equal(c.unavailable.length, 1);
  assert.equal(hasBlockingProblem(c), true);
});

test('quantités invalides refusées (0, négatif, décimal, texte, trop grand)', () => {
  for (const qty of [0, -2, 1.5, '3', null, 10000]) {
    const c = priceCart([{ variantId: 'v1', qty }], catalog);
    assert.equal(c.lines.length, 0, `qty=${qty}`);
    assert.equal(c.issues[0].code, 'invalid_qty');
  }
});

test('doublon de variante : une seule ligne conservée', () => {
  const c = priceCart([{ variantId: 'v1', qty: 2 }, { variantId: 'v1', qty: 5 }], catalog);
  assert.equal(c.lines.length, 1);
  assert.equal(c.lines[0].qty, 2);
});

test('aucune valeur validée : aucun minimum ni palier appliqué (pas de règle inventée)', () => {
  assert.equal(ORDER_RULES.globalMinimumFcfa, null);
  assert.deepEqual(ORDER_RULES.minimumQtyBySku, {});
  assert.deepEqual(ORDER_RULES.minimumQtyByProduct, {});
  assert.deepEqual(ORDER_RULES.volumeTiers, {});
  assert.equal(unitPriceFor('MA-01-1', 500, 12500), 12500);
  assert.equal(priceCart([{ variantId: 'v1', qty: 1 }], catalog).issues.length, 0);
});

test('le moteur applique les minimums dès qu’ils sont renseignés (valeurs de test, pas métier)', () => {
  const rules = { globalMinimumFcfa: 100000, minimumQtyBySku: { 'MA-21': 4 }, minimumQtyByProduct: { oignons: 10 }, volumeTiers: { 'MA-01-1': [{ minQty: 20, price: 11000 }] } };
  const c = priceCart([{ variantId: 'v1', qty: 5 }, { variantId: 'v3', qty: 2 }], catalog, rules);
  const codes = c.issues.map((i) => i.code).sort();
  assert.deepEqual(codes, ['below_global_minimum', 'below_product_minimum', 'below_variant_minimum']);
  assert.equal(unitPriceFor('MA-01-1', 20, 12500, rules), 11000);
  assert.equal(unitPriceFor('MA-01-1', 19, 12500, rules), 12500);
  assert.equal(evaluateRules([], rules).length, 0 + (rules.globalMinimumFcfa ? 1 : 0));
});

const ok = { firstName: 'Awa', lastName: 'Diop', company: 'Marché Sandaga', phone: '77 123 45 67', email: '', profile: 'grossiste', fulfilment: 'retrait', deliveryPlace: '', notes: '', acceptTerms: true };

test('checkout valide : retrait sans lieu, e-mail facultatif', () => {
  assert.deepEqual(validateCheckout(ok, 1), {});
});

test('transport organisé : lieu de livraison obligatoire', () => {
  assert.ok(validateCheckout({ ...ok, fulfilment: 'transport' }, 1).deliveryPlace);
  assert.deepEqual(validateCheckout({ ...ok, fulfilment: 'transport', deliveryPlace: 'Dakar, Médina' }, 1), {});
});

test('checkout invalide : champs, téléphone, e-mail, modalité, conditions, panier vide', () => {
  const e = validateCheckout({ ...ok, firstName: '', lastName: 'D', company: '', phone: '12', email: 'pas-un-mail', profile: '', fulfilment: '', acceptTerms: false }, 0);
  for (const k of ['firstName', 'lastName', 'company', 'phone', 'email', 'profile', 'fulfilment', 'acceptTerms', 'lines']) assert.ok(e[k], k);
  assert.ok(validateCheckout({ ...ok, phone: 'abc' }, 1).phone);
  assert.ok(validateCheckout({ ...ok, notes: 'x'.repeat(1001) }, 1).notes);
});
