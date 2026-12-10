import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://127.0.0.1:4320';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '4320'], { stdio: 'inherit' });
const json = async (path) => {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200, path);
  return response.json();
};

try {
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (server.exitCode !== null) throw new Error('Server exited');
    try {
      const response = await fetch(base + '/api/grocery-products', { signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = true; break; }
    } catch {
      // Wait for Next.js startup.
    }
    await delay(500);
  }
  assert.ok(ready);
  const home = await fetch(base + '/');
  assert.equal(home.status, 200);
  assert.equal(new URL(home.url).pathname, '/home/grocery-shop');
  const catalogue = await json('/api/grocery-products?limit=100');
  assert.ok(catalogue.products.length > 0);
  assert.ok(catalogue.products.every((p) => ['Fresh Fruits', 'Vegetables', 'Grocery'].includes(p.category)));
  assert.ok(catalogue.filters.categories.every((c) => ['Fresh Fruits', 'Vegetables', 'Grocery'].includes(c.name)));
  for (const category of catalogue.filters.categories) {
    const filtered = await json('/api/grocery-products?category=' + encodeURIComponent(category.name));
    assert.ok(filtered.products.length > 0);
    assert.ok(filtered.products.every((p) => p.category === category.name));
  }
  const first = catalogue.products[0];
  const matching = await json('/api/grocery-products?q=' + encodeURIComponent(first.name));
  assert.ok(matching.products.some((p) => p.id === first.id));
  assert.equal((await json('/api/grocery-products?q=__massassi_no_match__')).products.length, 0);
  const invalid = await json('/api/grocery-products?page=bad&limit=0');
  assert.equal(invalid.pagination.currentPage, 1);
  assert.ok(Number.isFinite(invalid.pagination.totalPages));
  const search = await json('/api/grocery-search?q=' + encodeURIComponent(first.name));
  assert.ok(search.products.some((p) => p.id === first.id));
  for (const route of ['/home/grocery-shop', '/grocery/shop', '/grocery/about', '/grocery/contact', '/grocery/product/' + first.slug, '/cart', '/login', '/register', '/reset-password']) {
    const response = await fetch(base + route, { signal: AbortSignal.timeout(20000) });
    assert.equal(response.status, 200, route);
    assert.match(await response.text(), /MASSASSI-AGRO/);
    console.log('PASS HTTP ' + route);
  }
  const robots = await fetch(base + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Disallow:\s*\//);
  const checkout = await fetch(base + '/checkout');
  assert.equal(new URL(checkout.url).pathname, '/cart');
  console.log('AMBAZ SMOKE PASS: routes, category filters, search, pagination, checkout guard');
} finally {
  server.kill();
}
