const test = require('node:test');
const assert = require('node:assert/strict');
const { readWordPressConfig, describeConfig, authHeader } = require('../.test-build/wordpress/config.js');

const base = { WP_INTEGRATION_ENABLED: '1', WP_API_BASE_URL: 'https://backend.exemple.com', WP_API_USER: 'svc-next', WP_API_APP_PASSWORD: 'abcd efgh ijkl' };

test('désactivée par défaut, même avec toutes les variables', () => {
  const r = readWordPressConfig({ ...base, WP_INTEGRATION_ENABLED: undefined });
  assert.equal(r.ok, false); assert.equal(r.issue, 'integration_disabled');
});
test('production Vercel sans GO explicite : refusée ; preview : acceptée', () => {
  assert.equal(readWordPressConfig({ ...base, VERCEL_ENV: 'production' }).issue, 'production_not_approved');
  assert.equal(readWordPressConfig({ ...base, VERCEL_ENV: 'preview' }).ok, true);
  assert.equal(readWordPressConfig({ ...base, VERCEL_ENV: 'production', WP_PRODUCTION_GO: '1' }).ok, true);
});
test('variables manquantes listées sans valeur', () => {
  const r = readWordPressConfig({ WP_INTEGRATION_ENABLED: '1', WP_API_BASE_URL: 'https://x.fr' });
  assert.equal(r.issue, 'missing'); assert.deepEqual(r.fields, ['WP_API_USER', 'WP_API_APP_PASSWORD']);
});
test('HTTPS obligatoire, http seulement sur localhost', () => {
  assert.equal(readWordPressConfig({ ...base, WP_API_BASE_URL: 'http://backend.exemple.com' }).issue, 'insecure_url');
  assert.equal(readWordPressConfig({ ...base, WP_API_BASE_URL: 'http://localhost:8088' }).ok, true);
});
test('URL avec identifiants, requête ou valeur invalide : refusée', () => {
  for (const u of ['https://a:b@backend.exemple.com', 'https://backend.exemple.com/?k=1', 'pas une url'])
    assert.equal(readWordPressConfig({ ...base, WP_API_BASE_URL: u }).issue, 'invalid_url');
});
test('normalisation : barre finale retirée, espaces du mot de passe retirés, bornes des délais', () => {
  const r = readWordPressConfig({ ...base, WP_API_BASE_URL: 'https://backend.exemple.com/', WP_API_TIMEOUT_MS: '999999', WP_API_RETRIES: '9' });
  assert.equal(r.config.baseUrl, 'https://backend.exemple.com');
  assert.equal(r.config.appPassword, 'abcdefghijkl');
  assert.equal(r.config.timeoutMs, 8000); assert.equal(r.config.retries, 1);
});
test('description et erreurs ne contiennent jamais utilisateur ni mot de passe', () => {
  const ok = readWordPressConfig(base);
  const txt = describeConfig(ok) + JSON.stringify(readWordPressConfig({ ...base, WP_API_BASE_URL: 'http://x.fr' }));
  assert.ok(!txt.includes('svc-next') && !txt.includes('abcdefgh'));
  assert.equal(authHeader(ok.config), 'Basic ' + Buffer.from('svc-next:abcdefghijkl').toString('base64'));
});
