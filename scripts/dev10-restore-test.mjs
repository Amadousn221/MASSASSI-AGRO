import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

assert.equal(process.env.GITHUB_ACTIONS, "true");
assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL, "1");
const cfg = JSON.parse(readFileSync(process.argv[2], "utf8"));
const db = new URL(cfg.DB_URL);
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.port, "54322");
assert.equal(db.pathname, "/postgres");
assert.equal(db.username, "postgres");
const container = "supabase_db_massassi-agro-local";
const inspection = JSON.parse(
  execFileSync("docker", ["inspect", container], { encoding: "utf8" }),
)[0];
assert.ok(inspection.State.Running);
const bindings = inspection.NetworkSettings.Ports["5432/tcp"];
assert.ok(
  bindings?.length &&
    bindings.every(
      (b) => ["127.0.0.1", "::1"].includes(b.HostIp) && b.HostPort === "54322",
    ),
);
const target = "massassi_restore_ci";

function command(args, options = {}) {
  // The existing local system administrator is required for preserving owners.
  // Never grant roles, alter authentication, or use remote credentials.
  return execFileSync(
    "docker",
    ["exec", "-i", "-u", "postgres", container, ...args],
    {
      maxBuffer: 128 * 1024 * 1024,
      stdio: ["pipe", "pipe", "pipe"],
      ...options,
    },
  );
}
function sql(database, statement) {
  return command(
    [
      "psql",
      "-X",
      "-qAt",
      "-w",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "supabase_admin",
      "-d",
      database,
      "-c",
      statement,
    ],
    { encoding: "utf8" },
  ).trim();
}
assert.equal(
  sql(
    "postgres",
    "select current_user || ':' || rolsuper::text from pg_roles where rolname=current_user",
  ),
  "supabase_admin:true",
  "local existing system administrator required",
);
const relations = sql(
  "postgres",
  "select quote_ident(n.nspname)||'.'||quote_ident(c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind in ('r','p') order by 1",
)
  .split("\n")
  .filter(Boolean);
assert.ok(relations.length >= 20);
assert.ok(
  relations.every((r) => /^(public|private)\.[a-z_][a-z_0-9]*$/.test(r)),
);
const required = [
  "public.confirmed_orders",
  "public.stock_events",
  "public.delivery_events",
  "public.finance_payment_events",
  "public.customer_payment_balances",
  "public.finance_dispatch_costs",
  "public.finance_delivered_quantities",
];
for (const r of required) {
  assert.ok(relations.includes(r), r);
  assert.ok(Number(sql("postgres", "select count(*) from " + r)) > 0, r);
}
function fingerprints(database) {
  const result = {};
  for (const r of relations) {
    const raw = sql(
      database,
      "select to_jsonb(t)::text from " + r + " t order by to_jsonb(t)::text",
    );
    result[r] = {
      sha256: createHash("sha256").update(raw).digest("hex"),
      count: sql(database, "select count(*) from " + r),
    };
  }
  return result;
}
const metadataQuery =
  "select jsonb_build_object('tables',(select jsonb_agg(jsonb_build_array(n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) z),pg_get_userbyid(c.relowner),c.reloptions) order by n.nspname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind in ('r','p','v')),'columns',(select jsonb_agg(jsonb_build_array(n.nspname,c.relname,a.attname,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(coalesce(a.attacl,'{}'::aclitem[])) z)) order by n.nspname,c.relname,a.attnum) from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind in ('r','p','v') and a.attnum>0 and not a.attisdropped),'schemas',(select jsonb_agg(jsonb_build_array(n.nspname,pg_get_userbyid(n.nspowner),(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(coalesce(n.nspacl,acldefault('n',n.nspowner))) z)) order by n.nspname) from pg_namespace n where n.nspname in ('public','private')),'policies',(select jsonb_agg(to_jsonb(p) order by p.schemaname,p.tablename,p.policyname) from pg_policies p where p.schemaname in ('public','private')),'functions',(select jsonb_agg(jsonb_build_array(n.nspname,p.proname,pg_get_function_identity_arguments(p.oid),p.prosecdef,p.proconfig,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) z),pg_get_userbyid(p.proowner)) order by n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' or (n.nspname='public' and p.proname='finance_dashboard')))::text";
const before = fingerprints("postgres");
const securityBefore = sql("postgres", metadataQuery);
const usersBefore = sql("postgres", "select count(*) from auth.users");
assert.ok(Number(usersBefore) > 0);
assert.equal(
  sql(
    "postgres",
    "select count(*) from pg_database where datname='massassi_restore_ci'",
  ),
  "0",
  "refuse existing restore database",
);
let created = false;
const started = Date.now();
try {
  const dump = command([
    "pg_dump",
    "-U",
    "supabase_admin",
    "-d",
    "postgres",
    "--format=custom",
    "--no-password",
  ]);
  assert.ok(dump.length > 0);
  assert.equal(dump.subarray(0, 5).toString(), "PGDMP");
  sql("postgres", "create database massassi_restore_ci template template0");
  created = true;
  command(
    [
      "pg_restore",
      "-U",
      "supabase_admin",
      "-d",
      target,
      "--exit-on-error",
      "--single-transaction",
      "--no-password",
    ],
    { input: dump },
  );
  assert.deepEqual(fingerprints(target), before, "business data mismatch");
  const restoredSecurity = sql(target, metadataQuery);
  assert.equal(
    createHash("sha256").update(restoredSecurity).digest("hex"),
    createHash("sha256").update(securityBefore).digest("hex"),
    "normalized security metadata mismatch",
  );
  assert.equal(sql(target, "select count(*) from auth.users"), usersBefore);
  for (const name of ["postgres", target]) {
    assert.equal(
      sql(
        name,
        "select count(*) from public.customer_payment_balances where reconciled_xof+remaining_xof<>total_xof",
      ),
      "0",
    );
    assert.equal(
      sql(
        name,
        "select count(*) from public.finance_dispatch_costs where quantity::numeric*unit_cost_xof<>cost_xof",
      ),
      "0",
    );
  }
  assert.deepEqual(fingerprints("postgres"), before, "source changed");
  console.log(
    "DEV10 RESTORE PASS " +
      JSON.stringify({
        tables: relations.length,
        dump_bytes: dump.length,
        elapsed_ms: Date.now() - started,
      }),
  );
} finally {
  if (created) sql("postgres", "drop database massassi_restore_ci");
}
