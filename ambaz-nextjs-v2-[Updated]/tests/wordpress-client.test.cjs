const test = require('node:test');
const assert = require('node:assert/strict');
const { WordPressClient, WordPressError } = require('../.test-build/wordpress/client.js');

const cfg = { baseUrl: 'https://backend.exemple.com', apiPath: '/wp-json/massassi/v1', user: 'svc-next', appPassword: 'S3cr3tS3cr3tS3cr3t', timeoutMs: 1000, retries: 1 };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const KEY = 'a'.repeat(40);
const make = (responses, over = {}) => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    const r = responses.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  return { client: new WordPressClient({ ...cfg, ...over }, { fetch, sleep: async () => {}, backoffMs: 1 }), calls };
};
const OK = () => json(201, { ref: 'C-261219-ABC123', status: 'a_confirmer', replayed: false, notified: false });

test('succès : authentification serveur, clé d’idempotence, aucune redirection suivie', async () => {
  const { client, calls } = make([OK()]);
  const r = await client.createRecord('order', { a: 1 }, KEY);
  assert.deepEqual(r, { ref: 'C-261219-ABC123', status: 'a_confirmer', replayed: false });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://backend.exemple.com/wp-json/massassi/v1/orders');
  assert.equal(calls[0].init.redirect, 'manual');
  assert.equal(calls[0].init.headers['Idempotency-Key'], KEY);
  assert.match(calls[0].init.headers.Authorization, /^Basic /);
});
test('503 puis 201 : nouvelle tentative avec la MÊME clé, une seule référence', async () => {
  const { client, calls } = make([json(503, { code: 'massassi_unavailable' }), OK()]);
  const r = await client.createRecord('quote', {}, KEY);
  assert.equal(r.ref, 'C-261219-ABC123');
  assert.equal(calls.length, 2);
  assert.equal(calls[0].init.headers['Idempotency-Key'], calls[1].init.headers['Idempotency-Key']);
  assert.ok(calls[0].url.endsWith('/quotes'));
});
test('échec transitoire persistant : erreur « transient » après les tentatives, jamais de succès simulé', async () => {
  const { client, calls } = make([json(502, {}), json(502, {})]);
  await assert.rejects(client.createRecord('order', {}, KEY), (e) => e instanceof WordPressError && e.kind === 'transient' && e.retryable === true && e.status === 502);
  assert.equal(calls.length, 2);
});
test('422 : refusé sans nouvelle tentative, champs en cause listés (sans valeurs)', async () => {
  const { client, calls } = make([json(422, { code: 'massassi_invalid', message: 'Données invalides.', data: { status: 422, fields: { 'customer.phone': 'invalid_phone', 'lines.0.cost': 'forbidden_field' } } })]);
  await assert.rejects(client.createRecord('order', {}, KEY), (e) => e.kind === 'rejected' && e.retryable === false && e.fields.includes('customer.phone'));
  assert.equal(calls.length, 1);
});
test('401/403 : « auth », sans nouvelle tentative ; 404 : « not_found » ; 409 clé réutilisée : « conflict »', async () => {
  for (const [status, kind] of [[401, 'auth'], [403, 'auth'], [404, 'not_found'], [409, 'conflict']]) {
    const { client, calls } = make([json(status, { code: 'massassi_key_reused' })]);
    await assert.rejects(client.createRecord('order', {}, KEY), (e) => e.kind === kind);
    assert.equal(calls.length, 1, `${status}`);
  }
});
test('409 « requête identique en cours » : traité comme transitoire et réessayé', async () => {
  const { client, calls } = make([json(409, { code: 'massassi_in_progress' }), json(200, { ref: 'D-261219-ABC123', status: 'demande_recue', replayed: true })]);
  const r = await client.createRecord('quote', {}, KEY);
  assert.equal(r.replayed, true); assert.equal(calls.length, 2);
});
test('délai dépassé : « transient/timeout » ; erreur réseau : « transient/network »', async () => {
  const abort = Object.assign(new Error('x'), { name: 'AbortError' });
  const t = make([abort, abort]);
  await assert.rejects(t.client.createRecord('order', {}, KEY), (e) => e.kind === 'transient' && e.code === 'timeout');
  const n = make([new TypeError('fetch failed'), new TypeError('fetch failed')]);
  await assert.rejects(n.client.createRecord('order', {}, KEY), (e) => e.kind === 'transient' && e.code === 'network');
});
test('redirection : jamais suivie, erreur « unexpected » (l’en-tête Authorization ne part pas ailleurs)', async () => {
  const { client, calls } = make([new Response(null, { status: 302, headers: { Location: 'https://autre.exemple/' } })]);
  await assert.rejects(client.createRecord('order', {}, KEY), (e) => e.kind === 'unexpected');
  assert.equal(calls.length, 1);
});
test('réponse hors contrat (référence invalide, JSON illisible) : refusée', async () => {
  const a = make([json(201, { ref: '../etc/passwd', status: 'x' })]);
  await assert.rejects(a.client.createRecord('order', {}, KEY), (e) => e.kind === 'unexpected');
  const b = make([new Response('<html>', { status: 201 })]);
  await assert.rejects(b.client.createRecord('order', {}, KEY), (e) => e.kind === 'unexpected');
});
test('aucun secret, charge utile ni message de réponse dans les erreurs', async () => {
  const { client } = make([json(500, { code: 'x', message: 'Fatou 770000001 S3cr3tS3cr3tS3cr3t' }), json(500, {})]);
  try { await client.createRecord('order', { customer: { name: 'Fatou' } }, KEY); assert.fail(); }
  catch (e) { const s = JSON.stringify(e) + e.message + e.stack; assert.ok(!/S3cr3t|Fatou|770000001|svc-next/.test(s)); }
});
test('lecture : référence invalide non appelée ; introuvable -> null', async () => {
  const { client, calls } = make([json(404, { code: 'massassi_not_found' })]);
  assert.equal(await client.getRecord('order', 'pas-une-ref'), null);
  assert.equal(calls.length, 0);
  assert.equal(await client.getRecord('order', 'C-261219-ABC123'), null);
});
