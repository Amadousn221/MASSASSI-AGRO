// Synthetic test fixtures, disposable GitHub Actions stack only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

assert.equal(process.env.GITHUB_ACTIONS, "true");
assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL, "1");
const status = JSON.parse(readFileSync(process.argv[2], "utf8"));
assert.equal(new URL(status.API_URL).origin, "http://127.0.0.1:54321");
assert.ok(["127.0.0.1", "localhost"].includes(new URL(status.DB_URL).hostname));
assert.ok(status.PUBLISHABLE_KEY?.startsWith("sb_publishable_"));
const sql = (input) =>
  execFileSync("psql", ["-X", "-q", "-v", "ON_ERROR_STOP=1", status.DB_URL], {
    input,
    stdio: ["pipe", "pipe", "pipe"],
  }).toString();

sql(`begin;
insert into public.catalog_categories(id,slug,name,published) values
 ('51000000-0000-4000-8000-000000000001','dev05-public','Catégorie test',true),
 ('51000000-0000-4000-8000-000000000002','dev05-hidden','Catégorie masquée',false);
insert into public.catalog_products(id,category_id,sku,slug,name,published) values
 ('52000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000001','DEV05-1','dev05-product','Produit fictif DEV05',true),
 ('52000000-0000-4000-8000-000000000002','51000000-0000-4000-8000-000000000001','DEV05-2','dev05-draft','Brouillon DEV05',false),
 ('52000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000002','DEV05-3','dev05-hidden-parent','Parent masqué',true);
insert into public.catalog_packagings(id,product_id,code,label,unit_code,quantity,published) values
 ('53000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000001','kg','Kilogramme test','kg',1,true),
 ('53000000-0000-4000-8000-000000000002','52000000-0000-4000-8000-000000000001','sac','Sac test','kg',25,true),
 ('53000000-0000-4000-8000-000000000003','52000000-0000-4000-8000-000000000001','draft','Brouillon','kg',10,false),
 ('53000000-0000-4000-8000-000000000004','52000000-0000-4000-8000-000000000002','hidden','Produit masqué','kg',1,true),
 ('53000000-0000-4000-8000-000000000005','52000000-0000-4000-8000-000000000003','hidden-parent','Catégorie masquée','kg',1,true),
 ('53000000-0000-4000-8000-000000000006','52000000-0000-4000-8000-000000000001','future','Futur','kg',2,true);
insert into public.catalog_prices(packaging_id,amount_xof,valid_from,valid_until,published) values
 ('53000000-0000-4000-8000-000000000001',1234,now()-interval '1 day',null,true),
 ('53000000-0000-4000-8000-000000000001',999,now()-interval '2 days',now()-interval '1 day',false),
 ('53000000-0000-4000-8000-000000000002',777,now()-interval '2 days',now()-interval '1 day',true),
 ('53000000-0000-4000-8000-000000000003',555,now()-interval '1 day',null,true),
 ('53000000-0000-4000-8000-000000000004',444,now()-interval '1 day',null,true),
 ('53000000-0000-4000-8000-000000000005',333,now()-interval '1 day',null,true),
 ('53000000-0000-4000-8000-000000000006',222,now()+interval '1 day',null,true);
commit;`);
async function rest(table, method = "GET", body) {
  const r = await fetch(status.API_URL + "/rest/v1/" + table, {
    method,
    headers: {
      apikey: status.PUBLISHABLE_KEY,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { code: r.status, data: await r.json() };
}
const packs = await rest(
  "catalog_packagings?select=code,availability&order=code",
);
assert.equal(packs.code, 200);
assert.deepEqual(
  packs.data.map((x) => x.code),
  ["future", "kg", "sac"],
);
assert.ok(packs.data.every((x) => x.availability === "a_confirmer"));
const prices = await rest("catalog_prices?select=amount_xof,currency");
assert.equal(prices.code, 200);
assert.deepEqual(prices.data, [{ amount_xof: 1234, currency: "XOF" }]);
const forbidden = await rest("catalog_prices", "POST", { amount_xof: 1 });
assert.ok([401, 403].includes(forbidden.code), "anonymous write denied");
sql(`do $test$ declare t text; r text; op text; begin
 foreach t in array array['catalog_packagings','catalog_prices'] loop
   if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then raise exception 'missing RLS'; end if;
   foreach r in array array['anon','authenticated'] loop
     foreach op in array array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
       if has_table_privilege(r,'public.'||t,op) then raise exception 'unexpected grant'; end if;
     end loop;
   end loop;
 end loop;
 begin insert into public.catalog_packagings(product_id,code,label,unit_code,quantity) values ('52000000-0000-4000-8000-000000000001','invalid','Invalid','kg',0); raise exception 'missing quantity check'; exception when check_violation then null; end;
 begin insert into public.catalog_prices(packaging_id,amount_xof,valid_from,published) values ('53000000-0000-4000-8000-000000000001',500,now(),true); raise exception 'missing unique published'; exception when unique_violation then null; end;
 begin insert into public.catalog_prices(packaging_id,amount_xof,valid_from) values ('53000000-0000-4000-8000-000000000001',0,now()); raise exception 'missing price check'; exception when check_violation then null; end;
end $test$;`);
console.log(
  "PASS DEV05 SQL/RLS: parent visibility, expiry, future prices, unpublished, writes denied, constraints",
);

const origin = "http://127.0.0.1:4323";
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "4323"],
  {
    cwd: "ambaz-nextjs-v2-[Updated]",
    env: {
      ...process.env,
      SUPABASE_LOCAL_URL: "http://127.0.0.1:54321",
      SUPABASE_LOCAL_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
      MASSASSI_LOCAL_APP_ORIGIN: origin,
    },
    stdio: "inherit",
  },
);
try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (app.exitCode !== null) throw Error("app exited");
    try {
      if ((await fetch(origin + "/api/catalogue?category=dev05-public")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(500);
  }
  assert.ok(ready);
  async function get(query, code = 200) {
    const r = await fetch(origin + "/api/catalogue" + query);
    assert.equal(r.status, code, query);
    assert.match(r.headers.get("cache-control") ?? "", /no-store/);
    return r.json();
  }
  const result = await get("?category=dev05-public");
  assert.equal(result.source, "supabase");
  assert.equal(result.pagination.total, 1);
  assert.equal(result.products.length, 1);
  const product = result.products[0];
  assert.equal(product.slug, "dev05-product");
  assert.equal(product.catalog_categories.slug, "dev05-public");
  const byCode = Object.fromEntries(
    product.catalog_packagings.map((x) => [x.code, x]),
  );
  assert.deepEqual(Object.keys(byCode).sort(), ["future", "kg", "sac"]);
  assert.equal(byCode.kg.catalog_prices[0].amount_xof, 1234);
  assert.equal(byCode.sac.catalog_prices.length, 0);
  assert.equal(byCode.future.catalog_prices.length, 0);
  assert.equal(byCode.sac.quantity, 25);
  assert.equal((await get("?slug=dev05-product")).products[0].id, product.id);
  await get("?slug=dev05-draft", 404);
  await get("?slug=dev05-hidden-parent", 404);
  await get("?limit=1000", 400);
  await get("?page=-1", 400);
  assert.equal(
    (await get("?category=dev05-public&page=2&limit=1")).products.length,
    0,
  );
  console.log(
    "DEV05 CATALOGUE API PASS — genuine Supabase data, no fallback, dated XOF and packaging",
  );
  async function grocery(path, expected = 200) {
    const r = await fetch(origin + path);
    assert.equal(r.status, expected, path);
    return r.json();
  }
  const list = await grocery(
    "/api/grocery-products?category=dev05-public&q=produit%20fictif",
  );
  assert.equal(list.source, "supabase");
  assert.equal(list.products.length, 1);
  assert.equal(list.products[0].price, null);
  assert.equal(list.products[0].availability, null);
  assert.equal(
    list.products[0].catalogue.packagings.find((p) => p.code === "kg")
      .amountXof,
    1234,
  );
  assert.equal(
    list.products[0].catalogue.packagings.find((p) => p.code === "sac")
      .amountXof,
    null,
  );
  assert.equal(
    (await grocery("/api/grocery-search?q=produit%20fictif")).products[0].slug,
    "dev05-product",
  );
  assert.equal(
    (await grocery("/api/grocery-products/dev05-product")).product.id,
    product.id,
  );
  await grocery("/api/grocery-products/dev05-draft", 404);
  assert.equal(
    (await grocery("/api/grocery-products?q=__no_catalogue_match__")).products
      .length,
    0,
  );
  console.log(
    "PASS DEV05 Ambaz API adapter: real list, filter, search, detail, null prices and no mock products",
  );
  assert.ok(process.env.MASSASSI_BROWSER_ROOT);
  const { chromium } = createRequire(
    resolve(process.env.MASSASSI_BROWSER_ROOT, "package.json"),
  )("playwright");
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        origin + "/grocery/shop?category=dev05-public&q=produit%20fictif",
      );
      const card = page
        .locator(".gfp-card")
        .filter({ hasText: "Produit fictif DEV05" });
      await card.waitFor({ state: "visible" });
      assert.equal(await page.locator(".gfp-card").count(), 1);
      assert.match(await card.innerText(), /1\s?234 FCFA/);
      assert.match(await card.innerText(), /Kilogramme test/);
      await card.locator(".gfp-card-name").click();
      await page
        .getByRole("heading", { name: "Produit fictif DEV05", exact: true })
        .waitFor({ state: "visible" });
      assert.match(
        await page.locator(".pdp-info-price").innerText(),
        /1\s?234 FCFA/,
      );
      await page.getByRole("button", { name: "Sac test", exact: true }).click();
      assert.equal(
        await page.locator(".pdp-info-price").innerText(),
        "Tarif à confirmer",
      );
      assert.match(await page.locator(".pdp-info-size").innerText(), /25 kg/);
      assert.ok(
        await page
          .getByRole("button", { name: "Commande indisponible", exact: true })
          .isDisabled(),
      );
      assert.equal(await page.locator('main img[src=""]').count(), 0);
      assert.equal(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth + 2,
        ),
        true,
      );
      assert.deepEqual(errors, []);
      await page.close();
      console.log("PASS DEV05 browser connected " + width + "px");
    }
  } finally {
    await browser.close();
  }
} finally {
  app.kill();
}
