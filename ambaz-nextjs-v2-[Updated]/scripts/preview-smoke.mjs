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
  assert.equal(new URL(home.url).pathname, '/');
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
  for (const route of ['/grocery/services','/grocery/commande','/grocery/devis','/grocery/conditions-commande','/home/grocery-shop', '/grocery/shop', '/grocery/about', '/grocery/contact', '/grocery/product/' + first.slug, '/cart', '/login', '/register', '/reset-password']) {
    const response = await fetch(base + route, { signal: AbortSignal.timeout(20000) });
    assert.equal(response.status, 200, route);
    assert.match(await response.text(), /MASSASSI-AGRO/);
    console.log('PASS HTTP ' + route);
  }
  const operations = await fetch(base + '/staff/operations');
  assert.equal(operations.status,200);
  assert.match(await operations.text(),/recette locale non activée/);
  const logistics = await fetch(base + '/staff/logistics');
  assert.equal(logistics.status,200);
  assert.match(await logistics.text(),/recette locale non activée/);
  const logisticsApi=await fetch(base+'/api/staff/logistics?resource=zone');
  assert.equal(logisticsApi.status,503);
  const finance=await fetch(base+'/staff/finance');assert.equal(finance.status,200);assert.match(await finance.text(),/recette locale non activée/);
  assert.equal((await fetch(base+'/api/staff/finance')).status,503);
  const manifest=await fetch(base+'/manifest.webmanifest');assert.equal(manifest.status,200);const m=await manifest.json();assert.equal(m.display,'standalone');assert.equal(m.start_url,'/home/grocery-shop');
  for(const size of [180,192,512]){const r=await fetch(base+'/pwa-icon/'+size);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/png/);const b=Buffer.from(await r.arrayBuffer());assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);}
  const worker=await fetch(base+'/massassi-sw.js');assert.equal(worker.status,200);assert.match(worker.headers.get('cache-control'),/no-store/);
  for(const path of ['/grocery/design-home-v2','/massassi/heroHomeM.jpg']){
    const denied=await fetch(base+path,{redirect:'manual'});
    assert.equal(denied.status,404,path+' must remain unavailable in production build');
  }
  const robots = await fetch(base + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Disallow:\s*\//);
  // Every existing demo page/route is enumerated from source, not just examples.
  const { readdir } = await import('node:fs/promises');
  const { join } = await import('node:path');
  async function inventory(dir, prefix = '') {
    const routes = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) routes.push(...await inventory(join(dir, entry.name), prefix+'/'+entry.name.replace(/\[.*?\]/g,'demo-fixture')));
      else if (/^(page|route)\.tsx?$/.test(entry.name)) routes.push(prefix || '/');
    }
    return routes;
  }
  const allowed = new Set(['/grocery/services','/grocery/commande','/grocery/devis','/grocery/conditions-commande','/grocery/professionnels', '/grocery/restauration', '/grocery/livraison', '/grocery/faq', '/grocery/mentions-legales', '/grocery/privacy-policy', '/grocery/terms-of-service', '/grocery/cookies', '/grocery/blog', '/grocery/partners', '/grocery/recruitment', '/', '/home/grocery-shop', '/grocery/about', '/grocery/contact', '/grocery/shop', '/grocery/product/demo-fixture', '/cart', '/checkout', '/staff/operations', '/staff/logistics', '/staff/finance', '/order-offer', '/login', '/register', '/reset-password', '/api/grocery-products', '/api/grocery-products/demo-fixture', '/api/grocery-search', '/api/account/session', '/api/staff/access', '/api/staff/session', '/api/catalogue', '/api/order-requests', '/api/staff/procurement', '/api/order-confirmations', '/api/staff/logistics', '/api/staff/finance']);
  const blocked = [...new Set(await inventory('src/app'))].filter(route => !allowed.has(route));
  assert.ok(blocked.length > 100, 'Demo inventory incomplete');
  for (let i=0;i<blocked.length;i+=12) {
    await Promise.all(blocked.slice(i,i+12).map(async route => {
      const res = await fetch(base+route,{redirect:'manual',signal:AbortSignal.timeout(20000)});
      assert.equal(res.status,404,route);
      assert.equal(await res.text(),'Page indisponible',route);
    }));
  }
  console.log('PASS demo route exposure: '+blocked.length+' routes refused');
  const checkout = await fetch(base + '/checkout');
  assert.equal(new URL(checkout.url).pathname, '/cart');
  console.log('AMBAZ SMOKE PASS: routes, category filters, search, pagination, checkout guard');
} finally {
  server.kill();
}
