const test = require('node:test');
const assert = require('node:assert/strict');
const { EventDispatcher, MemoryDeliveryLog } = require('../.test-build/events/dispatcher.js');
const { EVENT_CATALOG } = require('../.test-build/events/catalog.js');
const { orderReceivedEvent, quoteRequestedEvent } = require('../.test-build/events/index.js');
const { readBrevoConfig, TEMPLATE_KEYS } = require('../.test-build/brevo/config.js');
const { planNotifications, NOTIFICATIONS } = require('../.test-build/brevo/notifications.js');
const { hasVolumeTiers } = require('../.test-build/order-rules.js');

const ev = (over = {}) => ({ id: 'order.received:C-261219-ABC123', type: 'order.received', occurredAt: '2026-12-19T10:00:00Z', ref: 'C-261219-ABC123', customer: { email: 'awa@example.test' }, data: { totalFcfa: 7000 }, ...over });
const handler = (name, impl) => ({ name, handles: (e) => e.type === 'order.received', handle: impl });
const mk = (handlers, log = new MemoryDeliveryLog()) => ({ d: new EventDispatcher(handlers, log, { backoffMs: 1, sleep: async () => {} }), log });

test('aucun gestionnaire (Brevo inactif) : rapport vide, aucun appel', async () => {
  const { d } = mk([]);
  assert.deepEqual((await d.publish(ev())).results, []);
});
test('envoi réussi puis déduplication : le même événement n’est pas envoyé deux fois', async () => {
  let n = 0;
  const { d } = mk([handler('brevo', async () => { n++; })]);
  assert.equal((await d.publish(ev())).results[0].outcome, 'sent');
  assert.equal((await d.publish(ev())).results[0].outcome, 'duplicate');
  assert.equal(n, 1);
});
test('échec transitoire : nouvelles tentatives bornées puis succès', async () => {
  let n = 0;
  const { d } = mk([handler('brevo', async () => { if (++n < 3) throw new Error('boom'); })]);
  const r = (await d.publish(ev())).results[0];
  assert.equal(r.outcome, 'sent'); assert.equal(r.attempts, 3);
});
test('échec définitif : consigné sans donnée personnelle, ne lève jamais, les autres gestionnaires passent', async () => {
  let other = 0;
  const { d, log } = mk([handler('brevo', async () => { throw new Error('Fatou 770000001 awa@example.test'); }), handler('crm', async () => { other++; })]);
  const rep = await d.publish(ev());
  assert.equal(rep.results[0].outcome, 'failed'); assert.equal(rep.results[0].attempts, 3);
  assert.equal(rep.results[1].outcome, 'sent'); assert.equal(other, 1);
  const f = log.failed.get('brevo:order.received:C-261219-ABC123');
  assert.equal(f.error, 'Error');
  assert.ok(!/Fatou|770000001|example/.test(JSON.stringify([...log.failed])));
});
test('journal défaillant : la diffusion ne lève pas', async () => {
  const bad = { isDone: async () => { throw new Error('x'); }, markDone: async () => {}, markFailed: async () => {} };
  const d = new EventDispatcher([handler('brevo', async () => {})], bad, { sleep: async () => {} });
  assert.equal((await d.publish(ev())).results[0].outcome, 'failed');
});
test('un événement non géré par un gestionnaire est ignoré', async () => {
  let n = 0;
  const { d } = mk([handler('brevo', async () => { n++; })]);
  await d.publish(ev({ type: 'quote.requested', id: 'quote.requested:D-261219-ABC123' }));
  assert.equal(n, 0);
});

test('catalogue : les 9 événements recensés, deux câblés, aucune notification marketing sans consentement requis', () => {
  const types = Object.keys(EVENT_CATALOG);
  assert.equal(types.length, 9);
  assert.deepEqual(types.filter((t) => EVENT_CATALOG[t].state === 'wired').sort(), ['order.received', 'quote.requested']);
  assert.equal(EVENT_CATALOG['newsletter.subscribed'].marketing, true);
  for (const t of ['order.received', 'quote.requested']) { assert.ok(EVENT_CATALOG[t].internal && EVENT_CATALOG[t].customer); }
});
test('événements construits : identifiant déterministe, prix indicatifs, aucun champ de coût', () => {
  const o = orderReceivedEvent('C-261219-ABC123', { customer: { firstName: 'Awa', lastName: 'T', company: 'R', phone: '1', email: 'a@b.fr', profile: 'hotel' }, subtotalFcfa: 7000, fulfilment: 'retrait', lines: [{}] });
  assert.equal(o.id, 'order.received:C-261219-ABC123'); assert.equal(o.data.priceStatus, 'indicatif');
  const q = quoteRequestedEvent('D-261219-ABC123', { customer: { name: 'M', company: 'B', phone: '1', email: '', profile: 'grossiste' }, indicativeTotalFcfa: 0, fulfilment: 'transport', desiredDate: '', lines: [], manualReview: ['x'] });
  assert.equal(q.id, 'quote.requested:D-261219-ABC123'); assert.equal(q.data.manualReview, true);
  assert.ok(!/cost|cout|marge|margin/i.test(JSON.stringify([o, q])));
});

const brevoEnv = { BREVO_ENABLED: '1', BREVO_API_KEY: 'k', BREVO_SENDER_EMAIL: 'ne-pas-repondre@exemple.sn', BREVO_INTERNAL_TO: 'equipe@exemple.sn, vente@exemple.sn' };
test('Brevo : inactif par défaut ; production exige un GO explicite ; champs manquants listés', () => {
  assert.equal(readBrevoConfig({}).issue, 'disabled');
  assert.equal(readBrevoConfig({ ...brevoEnv, VERCEL_ENV: 'production' }).issue, 'production_not_approved');
  assert.equal(readBrevoConfig({ ...brevoEnv, VERCEL_ENV: 'production', BREVO_PRODUCTION_GO: '1' }).ok, true);
  const m = readBrevoConfig({ BREVO_ENABLED: '1' });
  assert.equal(m.issue, 'missing'); assert.deepEqual(m.fields, ['BREVO_API_KEY', 'BREVO_SENDER_EMAIL', 'BREVO_INTERNAL_TO']);
});
test('Brevo : aucun identifiant de gabarit inventé ; seuls les identifiants fournis sont lus', () => {
  const none = readBrevoConfig(brevoEnv);
  assert.deepEqual(none.config.templates, {});
  const some = readBrevoConfig({ ...brevoEnv, BREVO_TEMPLATE_ORDER_RECEIVED_INTERNAL: '12', BREVO_TEMPLATE_ORDER_RECEIVED_CUSTOMER: 'abc', BREVO_TEMPLATE_QUOTE_REQUESTED_INTERNAL: '-3' });
  assert.deepEqual(some.config.templates, { ORDER_RECEIVED_INTERNAL: 12 });
  assert.equal(TEMPLATE_KEYS.length, 12);
});
test('planification : gabarit manquant -> ignoré ; confirmation client sans e-mail -> ignorée ; jamais d’envoi improvisé', () => {
  const cfg0 = readBrevoConfig(brevoEnv).config;
  const p0 = planNotifications(ev(), cfg0);
  assert.equal(p0.messages.length, 0); assert.ok(p0.skipped.every((s) => s.reason === 'template_missing'));
  const cfg = { ...cfg0, templates: { ORDER_RECEIVED_INTERNAL: 11, ORDER_RECEIVED_CUSTOMER: 12 } };
  const p = planNotifications(ev(), cfg);
  assert.deepEqual(p.messages.map((m) => [m.audience, m.templateId, m.to]), [['internal', 11, ['equipe@exemple.sn', 'vente@exemple.sn']], ['customer', 12, ['awa@example.test']]]);
  assert.equal(p.messages[0].params.totalFcfa, 7000);
  const noMail = planNotifications(ev({ customer: { email: '' } }), cfg);
  assert.deepEqual(noMail.messages.map((m) => m.audience), ['internal']);
  assert.equal(noMail.skipped[0].reason, 'no_customer_email');
});
test('chaque événement prévu avec une notification pointe vers un gabarit connu', () => {
  for (const [type, specs] of Object.entries(NOTIFICATIONS)) for (const s of specs) assert.ok(TEMPLATE_KEYS.includes(s.template), `${type}:${s.template}`);
});
test('tarifs dégressifs : affichés seulement si un palier existe réellement', () => {
  assert.equal(hasVolumeTiers(['MA-01-1', 'MA-01-2']), false);
  assert.equal(hasVolumeTiers(['MA-01-1', 'MA-01-2'], { globalMinimumFcfa: null, minimumQtyBySku: {}, minimumQtyByProduct: {}, volumeTiers: { 'MA-01-2': [{ minQty: 10, price: 900 }] } }), true);
  assert.equal(hasVolumeTiers([], { volumeTiers: {} }), false);
});
