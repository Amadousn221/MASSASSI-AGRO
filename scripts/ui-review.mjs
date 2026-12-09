import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const require = createRequire(import.meta.url);
const toolRoot = process.env.MASSASSI_BROWSER_ROOT;
assert.ok(toolRoot, "MASSASSI_BROWSER_ROOT is required");
const toolRequire = createRequire(toolRoot + "/package.json");
const { chromium } = toolRequire("playwright");
const base = "http://127.0.0.1:4318";
const output = "test-results/ui-review";
await mkdir(output, { recursive: true });
const server = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "4318",
  ],
  { stdio: "inherit" },
);

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (server.exitCode !== null) throw new Error("Server stopped");
    try {
      if ((await fetch(base + "/api/health")).ok) {
        ready = true;
        break;
      }
    } catch {
      // Wait for startup.
    }
    await delay(250);
  }
  assert.ok(ready, "Server did not start");
  browser = await chromium.launch();
  const routes = [
    ["/", "accueil"],
    ["/catalogue", "catalogue"],
    ["/catalogue/DEMO-01", "produit"],
    ["/panier", "panier-vide"],
    ["/commandes", "commandes"],
    ["/compte", "compte"],
    ["/admin", "administration"],
  ];
  const errors = [];
  for (const width of [360, 390, 768, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 700 ? 844 : 900 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    for (const [route, name] of routes) {
      const response = await page.goto(base + route);
      assert.equal(response.status(), 200, route);
      await page.locator("main h1").waitFor({ state: "visible" });
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      assert.ok(
        dimensions.content <= dimensions.viewport + 1,
        "Horizontal overflow: " + route + " at " + width,
      );
      if (width === 390 || width === 1280) {
        await page.screenshot({
          path: output + "/" + width + "-" + name + ".png",
          fullPage: true,
        });
      }
      console.log("PASS viewport " + width + " " + route);
    }
    await page.goto(base + "/");
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent.trim()),
      "Aller au contenu",
    );
    await page.keyboard.press("Enter");
    assert.equal(new URL(page.url()).hash, "#main-content");
    await page
      .getByRole("navigation", { name: "Navigation principale" })
      .getByRole("link", { name: "Catalogue" })
      .click();
    await page.getByRole("heading", { name: "Les produits" }).waitFor();
    await page.waitForFunction(
      () => document.querySelectorAll(".product-card").length === 6,
    );
    await page.getByRole("button", { name: "Fruits", exact: true }).click();
    await page.getByText("2 référence(s) de démonstration").waitFor();
    await page.getByRole("button", { name: "Tous", exact: true }).click();
    await page.getByRole("searchbox").fill("inexistant");
    await page.getByRole("heading", { name: "Aucun produit trouvé" }).waitFor();
    await page.getByRole("searchbox").fill("oignon");
    await page.getByText("1 référence(s) de démonstration").waitFor();
    await page
      .getByRole("button", { name: "Ajouter un conditionnement de Oignon" })
      .click();
    await page.getByRole("link", { name: "Voir la sélection" }).click();
    await page.getByRole("heading", { name: "Votre sélection" }).waitFor();
    await page.getByRole("heading", { name: "Oignon", exact: true }).waitFor();
    assert.ok(
      await page
        .getByRole("button", { name: "Envoi indisponible" })
        .isDisabled(),
    );
    await page
      .getByRole("button", { name: "Ajouter un conditionnement de Oignon" })
      .click();
    await page.waitForFunction(
      () => document.querySelector(".basket-row output")?.textContent === "2",
    );
    if (width === 390 || width === 1280) {
      await page.screenshot({
        path: output + "/" + width + "-panier-rempli.png",
        fullPage: true,
      });
    }
    await page.getByRole("button", { name: "Vider la sélection" }).click();
    await page
      .getByRole("heading", { name: "Votre sélection est vide" })
      .waitFor();
    console.log("PASS interaction " + width);
    await page.close();
  }
  assert.deepEqual(errors, [], "Browser runtime errors");
  console.log("UI REVIEW PASS: 28 viewport checks, 4 interaction flows");
} finally {
  if (browser) await browser.close();
  server.kill();
}
