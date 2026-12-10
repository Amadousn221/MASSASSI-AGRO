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
  "select jsonb_build_object('tables',(select jsonb_agg(jsonb_build_array(n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(case when cardinality(coalesce(c.relacl,acldefault('r',c.relowner)))>0 then coalesce(c.relacl,acldefault('r',c.relowner)) else null::aclitem[] end) z),pg_get_userbyid(c.relowner),c.reloptions) order by n.nspname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind in ('r','p','v')),'columns',(select jsonb_agg(jsonb_build_array(n.nspname,c.relname,a.attname,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(case when cardinality(coalesce(a.attacl,'{}'::aclitem[]))>0 then coalesce(a.attacl,'{}'::aclitem[]) else null::aclitem[] end) z)) order by n.nspname,c.relname,a.attnum) from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind in ('r','p','v') and a.attnum>0 and not a.attisdropped),'schemas',(select jsonb_agg(jsonb_build_array(n.nspname,pg_get_userbyid(n.nspowner),(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(case when cardinality(coalesce(n.nspacl,acldefault('n',n.nspowner)))>0 then coalesce(n.nspacl,acldefault('n',n.nspowner)) else null::aclitem[] end) z)) order by n.nspname) from pg_namespace n where n.nspname in ('public','private')),'policies',(select jsonb_agg(to_jsonb(p) order by p.schemaname,p.tablename,p.policyname) from pg_policies p where p.schemaname in ('public','private')),'functions',(select jsonb_agg(jsonb_build_array(n.nspname,p.proname,pg_get_function_identity_arguments(p.oid),p.prosecdef,p.proconfig,(select coalesce(jsonb_agg(jsonb_build_array(z.grantor,z.grantee,z.privilege_type,z.is_grantable) order by z.grantor,z.grantee,z.privilege_type,z.is_grantable),'[]'::jsonb) from aclexplode(case when cardinality(coalesce(p.proacl,acldefault('f',p.proowner)))>0 then coalesce(p.proacl,acldefault('f',p.proowner)) else null::aclitem[] end) z),pg_get_userbyid(p.proowner)) order by n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' or (n.nspname='public' and p.proname='finance_dashboard')))::text";
const before = fingerprints("postgres");
const securityBefore = sql("postgres", metadataQuery);
function compareSecurity() {
  const actual = JSON.parse(sql(target, metadataQuery));
  const expected = JSON.parse(securityBefore);
  for (const key of Object.keys(expected)) {
    const x = actual[key];
    const y = expected[key];
    assert.ok(Array.isArray(x) && Array.isArray(y), key);
    assert.equal(x.length, y.length, key + ": object count");
    for (let i = 0; i < y.length; i++) {
      const label = y[i].slice(0, 2).join(".");
      const message = key + ": metadata mismatch at " + i + " " + label;
      assert.equal(
        createHash("sha256").update(JSON.stringify(x[i])).digest("hex"),
        createHash("sha256").update(JSON.stringify(y[i])).digest("hex"),
        message,
      );
    }
  }
}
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
  const sourceOwner = sql(
    "postgres",
    "select pg_get_userbyid(datdba) from pg_database where datname='postgres'",
  );
  assert.match(sourceOwner, /^(postgres|supabase_admin)$/);
  const createDatabase = `create database massassi_restore_ci owner ${sourceOwner} template template0`;
  sql("postgres", createDatabase);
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
  compareSecurity();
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
  // Rebuild only derived tables in the isolated restored copy.
  // Keep all original payment events, confirmed orders and stock/delivery ledgers.
  assert.equal(target, "massassi_restore_ci");
  sql(
    target,
    `begin;
drop function public.finance_dashboard(date,date);
drop trigger project_customer_payment_confirmation on public.finance_order_amounts;
drop trigger project_customer_payment_event on public.finance_payment_events;
drop function private.project_customer_payment_confirmation();
drop function private.project_customer_payment_event();
drop table public.customer_payment_balances;
drop view public.finance_line_economics;
drop trigger project_finance_order_lines on public.confirmed_orders;
drop trigger project_finance_dispatch_cost on public.stock_events;
drop trigger project_finance_delivery_quantity on public.delivery_events;
drop function private.project_finance_order_lines();
drop function private.project_finance_dispatch_cost();
drop function private.project_finance_delivery_quantity();
drop table public.finance_delivered_quantities;
drop table public.finance_dispatch_costs;
drop table public.finance_order_lines;
drop trigger project_customer_departure on public.delivery_departures;
drop trigger project_customer_delivery on public.delivery_events;
drop function private.project_customer_departure();
drop function private.project_customer_delivery();
drop table public.customer_delivery_tracking;
commit;`,
  );
  for (const file of [
    "20261210155626_customer_delivery_tracking.sql",
    "20261210164825_finance_cost_margin.sql",
    "20261210181835_finance_dashboard.sql",
    "20261210184617_customer_payment_balance.sql",
  ]) {
    const migration = readFileSync("supabase/migrations/" + file, "utf8");
    command(
      [
        "psql",
        "-X",
        "-q",
        "-w",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "supabase_admin",
        "-d",
        target,
      ],
      { input: "set role postgres;\n" + migration },
    );
  }
  assert.deepEqual(fingerprints(target), before, "populated replay mismatch");
  compareSecurity();
  // DEV09A amount backfill checked by equivalence without dropping its ledger.
  assert.equal(
    sql(
      target,
      `select count(*) from (
select o.id,o.customer_id,f.subtotal_xof,f.fulfillment_fee_xof,o.accepted_at
from public.confirmed_orders o join public.order_offers f on f.id=o.offer_id
except all
select order_id,customer_id,subtotal_xof,fulfillment_fee_xof,confirmed_at
from public.finance_order_amounts
) missing`,
    ),
    "0",
  );
  assert.equal(
    sql(target, "select count(*) from public.finance_order_amounts"),
    sql(target, "select count(*) from public.confirmed_orders"),
  );
  assert.deepEqual(fingerprints("postgres"), before, "source changed");
  console.log("DEV10 POPULATED PROJECTION REPLAY PASS");
} finally {
  if (created) sql("postgres", "drop database massassi_restore_ci");
}
