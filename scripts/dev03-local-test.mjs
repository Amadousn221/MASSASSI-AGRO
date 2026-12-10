// Only for a disposable local Supabase stack. No cloud credentials.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const status = JSON.parse(readFileSync(process.argv[2], "utf8"));
const base = status.API_URL;
const dbUrl = status.DB_URL;
const anonKey = status.ANON_KEY;
const serviceKey = status.SERVICE_ROLE_KEY;
function local(value, protocol) {
  const url = new URL(value);
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(url.hostname));
  assert.ok(protocol.includes(url.protocol));
}
local(base, ["http:"]);
local(dbUrl, ["postgresql:", "postgres:"]);
assert.ok(anonKey && serviceKey);
assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL, "1", "Disposable CI only");
assert.equal(process.env.GITHUB_ACTIONS, "true", "Do not run on a workstation");

const pass = (name) => console.log("PASS " + name);
async function req(
  path,
  { key = anonKey, token = key, method = "GET", body, schema } = {},
) {
  const res = await fetch(base + path, {
    method,
    headers: {
      apikey: key,
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      ...(schema
        ? { "Accept-Profile": schema, "Content-Profile": schema }
        : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  return { code: res.status, data };
}
const success = (r, name) => {
  assert.ok(r.code >= 200 && r.code < 300, name + ": HTTP " + r.code);
  return r.data;
};
const deny = (r, name) =>
  assert.ok(
    [400, 401, 403, 404, 406].includes(r.code),
    name + ": HTTP " + r.code,
  );
const select = async (table, token, query = "select=*") =>
  success(await req("/rest/v1/" + table + "?" + query, { token }), table);
const sql = (text) =>
  execFileSync("psql", ["-X", "-q", "-v", "ON_ERROR_STOP=1", dbUrl], {
    input: text,
    stdio: ["pipe", "pipe", "pipe"],
  }).toString();
const uuid = (id) => {
  assert.match(id, /^[0-9a-f-]{36}$/i);
  return id;
};
const password = "Local-test-" + randomBytes(20).toString("hex");
const users = {};
for (const label of ["a", "b", "none", "staff"]) {
  const email = "massassi-" + label + "@example.invalid";
  const result = success(
    await req("/auth/v1/admin/users", {
      key: serviceKey,
      method: "POST",
      body: {
        email,
        password,
        email_confirm: true,
        user_metadata: { role: "admin" },
      },
    }),
    "create synthetic " + label,
  );
  const id = uuid(result.id ?? result.user?.id);
  const session = success(
    await req("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email, password },
    }),
    "sign in " + label,
  );
  assert.ok(session.access_token);
  users[label] = { id, token: session.access_token };
}
const A = "10000000-0000-4000-8000-000000000001",
  B = "10000000-0000-4000-8000-000000000002";
const C = "20000000-0000-4000-8000-000000000001",
  H = "20000000-0000-4000-8000-000000000002";
sql(`begin;
insert into public.profiles(id,display_name,active) values ('${users.a.id}','Test A',true),('${users.b.id}','Test B',true),('${users.staff.id}','Test staff',true);
insert into public.customers(id,business_name,segment,active) values ('${A}','Test A','grossiste',true),('${B}','Test B','revendeur_detaillant',true);
insert into public.customer_memberships(customer_id,user_id,active) values ('${A}','${users.a.id}',true),('${B}','${users.b.id}',true);
insert into private.staff_roles(user_id,role,active) values ('${users.staff.id}','admin',true);
insert into public.catalog_categories(id,slug,name,published) values ('${C}','test-public','Public',true),('${H}','test-hidden','Masqué',false);
insert into public.catalog_products(category_id,sku,slug,name,published) values ('${C}','TEST-1','test-public','Public',true),('${C}','TEST-2','test-draft','Brouillon',false),('${H}','TEST-3','test-parent-hidden','Parent masqué',true);
commit;`);
const a = users.a.token,
  b = users.b.token;
const ids = (rows) => rows.map((r) => r.id).sort();
for (const token of [anonKey, a, b]) {
  assert.deepEqual(
    (await select("catalog_categories", token)).map((r) => r.slug),
    ["test-public"],
  );
  assert.deepEqual(
    (await select("catalog_products", token)).map((r) => r.sku),
    ["TEST-1"],
  );
}
pass("RLS01/12 published catalogue including hidden parent");
for (const table of ["profiles", "customers", "customer_memberships"])
  deny(await req("/rest/v1/" + table), "anonymous " + table);
pass("RLS02 anonymous private data denied");
assert.deepEqual(ids(await select("profiles", a)), [users.a.id]);
assert.deepEqual(ids(await select("customers", a)), [A]);
assert.deepEqual(await select("customers", a, "select=*&id=eq." + B), []);
assert.deepEqual(
  await select("profiles", a, "select=*&id=eq." + users.b.id),
  [],
);
assert.deepEqual(
  await select("customer_memberships", a, "select=*&user_id=eq." + users.b.id),
  [],
);
pass("RLS03/04 customer A isolation");
assert.deepEqual(ids(await select("customers", b)), [B]);
assert.deepEqual(await select("customers", b, "select=*&id=eq." + A), []);
pass("RLS05 customer B isolation");
assert.deepEqual(await select("customers", users.none.token), []);
assert.deepEqual(await select("profiles", users.none.token), []);
pass("RLS06 unprovisioned account");
for (const [table, method, body, filter] of [
  ["customers", "PATCH", { segment: "grand_acheteur" }, "id=eq." + A],
  ["profiles", "PATCH", { active: false }, "id=eq." + users.a.id],
  [
    "customer_memberships",
    "POST",
    { customer_id: B, user_id: users.a.id, active: true },
    "",
  ],
  [
    "customer_memberships",
    "PATCH",
    { active: true },
    "user_id=eq." + users.a.id,
  ],
  ["profiles", "DELETE", undefined, "id=eq." + users.a.id],
])
  deny(
    await req("/rest/v1/" + table + "?" + filter, { token: a, method, body }),
    "direct write " + table,
  );
for (const token of [anonKey, a, users.staff.token])
  deny(
    await req("/rest/v1/catalog_categories", {
      token,
      method: "POST",
      body: { slug: "forbidden", name: "Denied", published: true },
    }),
    "catalogue write",
  );
pass("RLS09/10/11 writes denied");
assert.deepEqual(await select("customers", users.staff.token), []);
assert.deepEqual(await select("customers", a, "select=*&id=eq." + B), []);
pass("RLS13/14 staff and self-declared admin metadata do not bypass");
for (const token of [anonKey, a, users.staff.token])
  deny(
    await req("/rest/v1/staff_roles", { token, schema: "private" }),
    "private roles",
  );
pass("RLS15 private roles not exposed");
sql(
  `update public.customer_memberships set active=false where user_id='${users.a.id}';`,
);
assert.deepEqual(await select("customers", a), []);
pass("RLS07/AUTH04 old JWT membership revocation");
sql(
  `update public.customer_memberships set active=true where user_id='${users.a.id}'; update public.profiles set active=false where id='${users.a.id}';`,
);
for (const table of ["profiles", "customers", "customer_memberships"])
  assert.deepEqual(await select(table, a), []);
pass("RLS08 profile disabled");
sql(`do $test$ begin
  begin insert into public.catalog_products(category_id,sku,slug,name) values ('${C}','TEST-1','test-duplicate','Duplicate'); raise exception 'missing unique'; exception when unique_violation then null; end;
  begin insert into public.catalog_products(category_id,sku,slug,name) values ('${C}','TEST-4','test-public','Duplicate'); raise exception 'missing unique slug'; exception when unique_violation then null; end;
  begin insert into public.catalog_products(category_id,sku,slug,name) values ('30000000-0000-4000-8000-000000000001','TEST-4','test-fk','Invalid FK'); raise exception 'missing fk'; exception when foreign_key_violation then null; end;
  begin insert into public.customers(business_name,segment) values ('Invalid','admin'); raise exception 'missing segment check'; exception when check_violation then null; end;
  begin delete from public.profiles where id='${users.a.id}'; raise exception 'missing restrict'; exception when foreign_key_violation then null; end;
end $test$;`);
pass("RLS16/17 constraints and restrict");
sql(`do $test$ declare t text; r text; op text; begin
  foreach t in array array['profiles','customers','customer_memberships','catalog_categories','catalog_products'] loop
    if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then raise exception 'RLS missing %',t; end if;
    foreach r in array array['anon','authenticated'] loop
      foreach op in array array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
        if has_table_privilege(r,'public.'||t,op) then raise exception 'unexpected grant % % %',r,t,op; end if;
      end loop;
    end loop;
  end loop;
  if has_schema_privilege('anon','private','USAGE') or has_schema_privilege('authenticated','private','USAGE') then raise exception 'private schema grant'; end if;
end $test$;`);
pass("RLS18 actual grants and policies");
const userIds = async () => {
  const result = success(
    await req("/auth/v1/admin/users?page=1&per_page=100", { key: serviceKey }),
    "list local synthetic users",
  );
  assert.ok(Array.isArray(result.users));
  return result.users.map((user) => user.id).sort();
};
const beforeSignup = await userIds();
assert.equal(beforeSignup.length, 4);
for (const [label, body] of [
  ["public signup", { email: "forbidden@example.invalid", password }],
  ["anonymous signup", {}],
]) {
  const result = await req("/auth/v1/signup", { method: "POST", body });
  assert.ok(
    [400, 403, 422].includes(result.code),
    label + ": HTTP " + result.code,
  );
  assert.ok(
    !result.data?.access_token && !result.data?.user?.id,
    label + ": unexpected session/user",
  );
}
assert.deepEqual(await userIds(), beforeSignup, "signup created an account");
pass("AUTH07 public and anonymous signup denied; user count unchanged");
sql(`update public.profiles set active=true where id='${users.a.id}';`);
assert.deepEqual(ids(await select("customers", a)), [A]);
const pieces = a.split(".");
const tampered =
  pieces[0] +
  "." +
  Buffer.from(
    JSON.stringify({
      ...JSON.parse(Buffer.from(pieces[1], "base64url").toString()),
      sub: users.b.id,
    }),
  ).toString("base64url") +
  "." +
  pieces[2];
deny(await req("/rest/v1/customers", { token: tampered }), "tampered JWT");
pass("AUTH03 forged JWT rejected by Data API");
console.log("DEV03 LOCAL DATA API PASS — no application SSR tests yet");

const publishable = status.PUBLISHABLE_KEY;
assert.ok(
  publishable?.startsWith("sb_publishable_"),
  "Local publishable key required",
);
const appOrigin = "http://127.0.0.1:4322";
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "4322"],
  {
    cwd: "ambaz-nextjs-v2-[Updated]",
    env: {
      ...process.env,
      SUPABASE_LOCAL_URL: "http://127.0.0.1:54321",
      SUPABASE_LOCAL_PUBLISHABLE_KEY: publishable,
      MASSASSI_LOCAL_APP_ORIGIN: appOrigin,
    },
    stdio: "inherit",
  },
);
try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (app.exitCode !== null) throw Error("Application exited");
    try {
      const r = await fetch(appOrigin + "/api/account/session");
      if (r.status === 401) {
        ready = true;
        break;
      }
    } catch {}
    await delay(500);
  }
  assert.ok(ready, "Application not ready / anonymous session not denied");
  const path = "/api/account/session";
  async function request(jar, method = "GET", body, origin = appOrigin) {
    const r = await fetch(appOrigin + path, {
      method,
      headers: {
        ...(jar.size
          ? { Cookie: [...jar].map(([n, v]) => n + "=" + v).join("; ") }
          : {}),
        ...(method !== "GET" ? { Origin: origin } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    assert.match(r.headers.get("cache-control") ?? "", /no-store/);
    for (const cookie of r.headers.getSetCookie()) {
      assert.match(cookie, /httponly/i);
      assert.match(cookie, /samesite=lax/i);
      const [nameValue] = cookie.split(";");
      const eq = nameValue.indexOf("=");
      const name = nameValue.slice(0, eq),
        value = nameValue.slice(eq + 1);
      if (!value || /max-age=0(?:;|$)/i.test(cookie)) jar.delete(name);
      else jar.set(name, value);
    }
    return { code: r.status, data: await r.json() };
  }
  const jarA = new Map(),
    jarB = new Map(),
    anonymous = new Map();
  assert.equal((await request(anonymous)).code, 401);
  const credentials = (label) => ({
    email: "massassi-" + label + "@example.invalid",
    password,
  });
  assert.equal(
    (await request(anonymous, "POST", credentials("a"), "http://evil.invalid"))
      .code,
    403,
  );
  assert.equal(
    (
      await request(anonymous, "POST", {
        ...credentials("a"),
        password: "wrong-password",
      })
    ).code,
    401,
  );
  assert.equal((await request(jarA, "POST", credentials("a"))).code, 200);
  assert.ok(jarA.size > 0);
  assert.deepEqual(ids((await request(jarA)).data.customers), [A]);
  assert.equal((await request(jarB, "POST", credentials("b"))).code, 200);
  assert.deepEqual(ids((await request(jarB)).data.customers), [B]);
  assert.deepEqual(ids((await request(jarA)).data.customers), [A]);
  assert.equal(
    (await request(new Map(), "POST", credentials("none"))).code,
    403,
  );
  assert.equal(
    (await request(new Map(), "POST", credentials("staff"))).code,
    403,
  );
  const forged = new Map([...jarA].map(([n]) => [n, "invalid-session"]));
  assert.equal((await request(forged)).code, 401);
  sql(
    `update public.customer_memberships set active=false where user_id='${users.a.id}';`,
  );
  assert.equal((await request(jarA)).code, 403);
  assert.deepEqual(ids((await request(jarB)).data.customers), [B]);
  assert.equal(
    (await request(jarB, "DELETE", undefined, "http://evil.invalid")).code,
    403,
  );
  assert.equal((await request(jarB, "DELETE")).code, 200);
  assert.equal((await request(jarB)).code, 401);
  assert.equal((await request(anonymous)).code, 401);
  console.log(
    "DEV03 APP AUTH PASS — login, isolation, invalid credentials/cookies, CSRF, revocation, logout and no-store",
  );
  // The same real application and synthetic accounts, now through Chromium.
  sql(
    `update public.customer_memberships set active=true where user_id='${users.a.id}';`,
  );
  assert.ok(process.env.MASSASSI_BROWSER_ROOT, "Chromium test tool required");
  const requireBrowser = createRequire(
    resolve(process.env.MASSASSI_BROWSER_ROOT, "package.json"),
  );
  const { chromium } = requireBrowser("playwright");
  const browser = await chromium.launch({ headless: true });
  try {
    const ctxA = await browser.newContext({
      viewport: { width: 1280, height: 900 },
    });
    const ctxB = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const pageA = await ctxA.newPage(),
      pageB = await ctxB.newPage();
    const visible = async (page, text) =>
      page
        .getByText(text, { exact: true })
        .waitFor({ state: "visible", timeout: 15000 });
    const login = async (page, label) => {
      await page.goto(appOrigin + "/login");
      await page
        .getByRole("textbox", { name: "Adresse e-mail", exact: true })
        .fill(credentials(label).email);
      await page.getByLabel("Mot de passe", { exact: true }).fill(password);
      await page
        .getByRole("button", { name: "Se connecter", exact: true })
        .click();
      await visible(page, "Vous êtes connecté à votre espace professionnel.");
    };
    await login(pageA, "a");
    await visible(pageA, "Test A");
    assert.equal(await pageA.getByText("Test B", { exact: true }).count(), 0);
    await login(pageB, "b");
    await visible(pageB, "Test B");
    assert.equal(await pageB.getByText("Test A", { exact: true }).count(), 0);
    await pageA.reload();
    await visible(pageA, "Test A");
    const cookies = await ctxA.cookies(appOrigin);
    const sessionCookies = cookies.filter((c) => c.name.startsWith("sb-"));
    assert.ok(sessionCookies.length > 0);
    assert.ok(sessionCookies.every((c) => c.httpOnly && c.sameSite === "Lax"));
    sql(
      `update public.customer_memberships set active=false where user_id='${users.a.id}';`,
    );
    await pageA.reload();
    await pageA
      .getByRole("button", { name: "Se connecter", exact: true })
      .waitFor({ state: "visible" });
    assert.equal(await pageA.getByText("Test A", { exact: true }).count(), 0);
    await pageB.reload();
    await visible(pageB, "Test B");
    await pageB
      .getByRole("button", { name: "Se déconnecter", exact: true })
      .click();
    await pageB
      .getByRole("button", { name: "Se connecter", exact: true })
      .waitFor({ state: "visible" });
    await pageB.reload();
    await pageB
      .getByRole("button", { name: "Se connecter", exact: true })
      .waitFor({ state: "visible" });
    assert.equal(await pageB.getByText("Test B", { exact: true }).count(), 0);
    await pageB
      .getByRole("textbox", { name: "Adresse e-mail", exact: true })
      .fill(credentials("b").email);
    await pageB
      .getByLabel("Mot de passe", { exact: true })
      .fill("wrong-password");
    await pageB
      .getByRole("button", { name: "Se connecter", exact: true })
      .click();
    await pageB
      .getByRole("alert")
      .filter({ hasText: "Connexion impossible" })
      .waitFor({ state: "visible" });
    assert.equal(await pageB.getByText("Test B", { exact: true }).count(), 0);
    console.log(
      "DEV03 BROWSER AUTH PASS — desktop/mobile login, isolation, reload, cookie flags, revocation, logout, wrong password",
    );
  } finally {
    await browser.close();
  }
  const { runStaffTests } = await import(
    "../ambaz-nextjs-v2-[Updated]/scripts/staff-access-test.mjs"
  );
  await runStaffTests({ status, users, password, sql, appOrigin });
} finally {
  app.kill();
}
