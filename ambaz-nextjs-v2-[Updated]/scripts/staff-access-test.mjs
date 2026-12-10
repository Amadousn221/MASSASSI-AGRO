import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServerClient } from '@supabase/ssr';

// RFC 6238 TOTP, only to verify the disposable runner's synthetic accounts.
function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, value = 0;
  const bytes = [];
  for (const c of secret.toUpperCase().replace(/=+$/, '')) {
    const index = alphabet.indexOf(c);
    assert.ok(index >= 0);
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 255);
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', Buffer.from(bytes)).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
}

export async function runStaffTests({ status, users, password, sql, appOrigin }) {
  assert.equal(process.env.GITHUB_ACTIONS, 'true');
  assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL, '1');
  assert.equal(appOrigin, 'http://127.0.0.1:4322');
  assert.equal(new URL(status.API_URL).origin, 'http://127.0.0.1:54321');
  const key = status.PUBLISHABLE_KEY;
  assert.ok(key?.startsWith('sb_publishable_'));
  const base = status.API_URL;
  function makeClient() {
    const jar = new Map();
    const client = createServerClient(base, key, {
      cookies: {
        getAll: () => [...jar].map(([name,value]) => ({name,value})),
        setAll: (values) => {
          for (const {name,value,options} of values) {
            if (!value || options.maxAge === 0) jar.delete(name);
            else jar.set(name,value);
          }
        },
      },
    });
    return { client, jar };
  }
  async function access(jar, area, expected) {
    const result = await fetch(appOrigin + '/api/staff/access?area=' + encodeURIComponent(area), {
      headers: { Cookie: [...jar].map(([name,value])=> name+'='+value).join('; ') },
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(result.status, expected, 'staff area '+area);
    assert.match(result.headers.get('cache-control') ?? '', /no-store/);
    const body = await result.json();
    if (expected === 200) assert.deepEqual(body, {status:'authorized',area});
    else assert.ok(!body.area);
  }
  async function signIn(label) {
    const fixture = makeClient();
    const result = await fixture.client.auth.signInWithPassword({email:'massassi-'+label+'@example.invalid',password});
    assert.ok(!result.error && result.data.session, 'staff test sign in');
    return fixture;
  }
  async function mfa(fixture) {
    const enrolled = await fixture.client.auth.mfa.enroll({factorType:'totp',friendlyName:'CI only'});
    assert.ok(!enrolled.error && enrolled.data?.totp?.secret, 'TOTP enrollment');
    const verified = await fixture.client.auth.mfa.challengeAndVerify({factorId:enrolled.data.id,code:totp(enrolled.data.totp.secret)});
    assert.ok(!verified.error, 'TOTP verification');
    const session = await fixture.client.auth.getSession();
    assert.ok(!session.error && session.data.session, 'MFA session');
    const payload = JSON.parse(Buffer.from(session.data.session.access_token.split('.')[1],'base64url').toString());
    assert.equal(payload.aal,'aal2');
    return enrolled.data.totp.secret;
  }
  await access(new Map(),'admin',401);
  const staff = await signIn('staff');
  const b = await signIn('b');
  await access(staff.jar,'admin',403);
  await access(b.jar,'admin',403);
  await access(staff.jar,'unknown',400);
  const noMfa = await staff.client.from('staff_access').select('role');
  assert.ok(!noMfa.error);
  assert.deepEqual(noMfa.data,[]);
  console.log('PASS STAFF01 AAL1 and unauthenticated access denied');

  // Real Auth MFA, not forged JWTs; this is a synthetic account on an isolated stack.
  const staffSecret = await mfa(staff);
  const roles = await staff.client.from('staff_access').select('role');
  assert.ok(!roles.error);
  assert.deepEqual(roles.data,[{role:'admin'}]);
  await access(staff.jar,'admin',200);
  await access(staff.jar,'operations',403);
  await access(staff.jar,'finance',403);
  await mfa(b);
  await access(b.jar,'admin',403);
  await access(b.jar,'operations',403);
  console.log('PASS STAFF02 AAL2 actual role only; MFA customer and self-declared metadata denied');

  const write = await staff.client.from('staff_access').insert({role:'finance'});
  assert.ok(write.error,'staff cannot assign their own roles');
  const privateRead = await staff.client.schema('private').from('staff_roles').select('role');
  assert.ok(privateRead.error,'private schema is not exposed');
  console.log('PASS STAFF03 direct role writes and private schema access denied');

  // Real Chromium login with the existing Ambaz form; no enrollment secrets persisted.
  assert.ok(process.env.MASSASSI_BROWSER_ROOT);
  const { chromium } = createRequire(resolve(process.env.MASSASSI_BROWSER_ROOT, 'package.json'))('playwright');
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    await page.goto(appOrigin+'/login?espace=personnel');
    await page.getByLabel('Adresse e-mail',{exact:true}).fill('massassi-staff@example.invalid');
    await page.getByLabel('Mot de passe',{exact:true}).fill(password);
    await page.getByRole('button',{name:'Se connecter',exact:true}).click();
    const input = page.getByLabel('Code de vérification',{exact:true});
    await input.waitFor({state:'visible'});
    assert.equal(await page.evaluate(async()=> (await fetch('/api/staff/access?area=admin')).status),403);
    // Use the next TOTP interval to avoid reusing the enrollment code.
    await delay(30000 - Date.now()%30000 + 1000);
    await input.fill(totp(staffSecret));
    await page.getByRole('button',{name:'Vérifier le code',exact:true}).click();
    await page.getByText('Habilitations du personnel vérifiées.',{exact:true}).waitFor({state:'visible',timeout:15000});
    await page.getByText('Administration',{exact:true}).waitFor({state:'visible'});
    assert.equal(await page.evaluate(async()=> (await fetch('/api/staff/access?area=admin')).status),200);
    assert.equal(await page.evaluate(async()=> (await fetch('/api/staff/access?area=finance')).status),403);
    await page.reload();
    await page.getByText('Habilitations du personnel vérifiées.',{exact:true}).waitFor({state:'visible'});
    await page.getByRole('button',{name:'Se déconnecter',exact:true}).click();
    await page.getByRole('button',{name:'Se connecter',exact:true}).waitFor({state:'visible'});
    assert.equal(await page.evaluate(async()=> (await fetch('/api/staff/access?area=admin')).status),401);
    console.log('PASS STAFF05 Chromium staff login, TOTP, denied cross-role, reload and logout');
  } finally { await browser.close(); }

  // An explicit refresh checks a real refresh-token rotation without waiting for expiry.
  const refreshed = await staff.client.auth.refreshSession();
  assert.ok(!refreshed.error && refreshed.data.session, 'explicit refresh');
  await access(staff.jar,'admin',200);
  sql(`update private.staff_roles set active=false where user_id='${users.staff.id}' and role='admin';`);
  await access(staff.jar,'admin',403);
  sql(`update private.staff_roles set active=true where user_id='${users.staff.id}' and role='admin';`);
  await access(staff.jar,'admin',200);
  sql(`update public.profiles set active=false where id='${users.staff.id}';`);
  await access(staff.jar,'admin',403);
  console.log('PASS STAFF04 explicit refresh, live role revocation and profile disable');
  await staff.client.auth.signOut({scope:'local'});
  await b.client.auth.signOut({scope:'local'});
  await access(staff.jar,'admin',401);
  console.log('DEV03 STAFF ACCESS PASS — no business operation enabled');
}
