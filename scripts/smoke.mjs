import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const require = createRequire(import.meta.url);
const base = "http://127.0.0.1:4317";
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "4317",
  ],
  { stdio: "inherit" },
);

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null)
      throw new Error("Next.js stopped unexpectedly");
    try {
      const response = await fetch(base + "/api/health", {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // Wait for startup.
    }
    await delay(500);
  }
  assert.equal(ready, true, "Next.js failed to start");
  const health = await fetch(base + "/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), {
    status: "ok",
    service: "massassi-agro",
  });
  assert.match(health.headers.get("cache-control") ?? "", /no-store/);
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /MASSASSI-AGRO/);
  assert.equal(home.headers.get("x-content-type-options"), "nosniff");
  for (const path of [
    "/catalogue",
    "/catalogue/DEMO-01",
    "/panier",
    "/commandes",
    "/compte",
    "/admin",
  ]) {
    const page = await fetch(base + path);
    assert.equal(page.status, 200, path);
    assert.match(await page.text(), /MASSASSI-AGRO|MASSASSI/);
  }
  const invalidProduct = await fetch(base + "/catalogue/NOT-FOUND");
  assert.equal(invalidProduct.status, 404);
  const missing = await fetch(base + "/__smoke_missing__");
  assert.equal(missing.status, 404);
  console.log("Smoke tests: PASS (health, home, security header, 404)");
} finally {
  child.kill();
}
