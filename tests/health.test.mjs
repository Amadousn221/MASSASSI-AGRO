import assert from "node:assert/strict";
import { test } from "node:test";
import { getHealth } from "../src/lib/health.ts";

test("exposes only public health information", () => {
  assert.deepEqual(getHealth(), { status: "ok", service: "massassi-agro" });
});

test("returns independent payloads", () => {
  const first = getHealth();
  first.status = "broken";
  assert.equal(getHealth().status, "ok");
});
