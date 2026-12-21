const test = require('node:test');
const assert = require('node:assert/strict');
const { catalogueItemToProduct } = require('../.test-build/catalogue/to-product.js');
const { pickComplements, legacyToComplement, catalogueToComplement } = require('../.test-build/complements.js');

const wp = { code: 'MA-C-041', name: 'Ail frais', commercialStatus: 'prix_sur_demande', route: 'quote', availability: 'disponible', availabilityNote: '', origin: '', grade: '', pack: { unit: '', qty: '', contentUnit: '', label: '' }, minOrderQty: null, priceFcfa: null, categories: [{ slug: 'oignons', name: 'Oignons et ail', family: 'Légumes' }], summary: 'Résumé', description: 'Texte', image: null };

test('adaptateur : aucun prix, aucune variante, aucun conditionnement inventé', () => {
  const p = catalogueItemToProduct(wp);
  assert.equal(p.id, 'wp-MA-C-041');
  assert.equal(p.price, 0);
  assert.deepEqual(p.variants, []);
  assert.deepEqual(p.sizes, []);
  assert.equal(p.category, 'Légumes');
  assert.equal(p.images[0].src, '/massassi/products/placeholder.svg');
});

test('adaptateur : une image publique remplace le visuel « Photo à venir »', () => {
  const p = catalogueItemToProduct({ ...wp, image: { url: 'https://cdn.example.test/a.webp', alt: 'Ail', width: 800, height: 800 } });
  assert.equal(p.images[0].src, 'https://cdn.example.test/a.webp');
});

test('compléments : courant exclu, même famille d\'abord, pas de doublon, 4 au plus', () => {
  const mk = (key, family) => ({ key, href: '/x/' + key, name: key, image: null, alt: key, pack: '', price: 'Prix sur demande', family });
  const list = [mk('a', 'Fruits'), mk('b', 'Légumes'), mk('c', 'Fruits'), mk('d', 'Légumes'), mk('b', 'Légumes'), mk('e', 'Légumes'), mk('f', 'Fruits')];
  const out = pickComplements('b', 'Légumes', list);
  assert.equal(out.length, 4);
  assert.ok(!out.some((c) => c.key === 'b'));
  assert.equal(new Set(out.map((c) => c.key)).size, out.length);
  assert.deepEqual(out.slice(0, 2).map((c) => c.family), ['Légumes', 'Légumes']);
});

test('compléments : prix WordPress affiché seulement si route « order » et prix valide', () => {
  const fmt = (n) => `${n} F`;
  assert.equal(catalogueToComplement(wp, fmt).price, 'Prix sur demande');
  assert.equal(catalogueToComplement({ ...wp, route: 'order', priceFcfa: 1000 }, fmt).price, '1000 F');
  assert.equal(catalogueToComplement({ ...wp, route: 'quote', priceFcfa: 1000 }, fmt).price, 'Prix sur demande');
  assert.equal(legacyToComplement({ id: 'agro-x', slug: 'x', name: 'X', category: 'Fruits', image: '/i.webp', alt: 'X', order: 0, variants: [{ id: 'v', label: 'Sac de 25 Kg', price: 0, sku: 's' }] }, fmt).price, 'Prix sur demande');
});
