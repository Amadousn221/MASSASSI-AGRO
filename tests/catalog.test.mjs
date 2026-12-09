import assert from "node:assert/strict";
import { test } from "node:test";
import {
  changeQuantity,
  filterProducts,
  selectionCount,
} from "../src/features/demo/catalog.ts";

test("filters by category and case-insensitive query", () => {
  assert.equal(filterProducts(" OIGNON ", "Légumes").length, 1);
  assert.equal(filterProducts("oignon", "Fruits").length, 0);
  assert.equal(filterProducts("unknown", "Tous").length, 0);
});

test("rejects unknown products and noninteger changes", () => {
  const empty = {};
  assert.equal(changeQuantity(empty, "invalid", 1), empty);
  assert.equal(changeQuantity(empty, "DEMO-01", 1.5), empty);
});

test("bounds quantities and removes zero lines without mutating inputs", () => {
  const empty = {};
  const one = changeQuantity(empty, "DEMO-01", 1);
  assert.deepEqual(empty, {});
  assert.equal(selectionCount(one), 1);
  assert.equal(selectionCount(changeQuantity(one, "DEMO-01", 1000)), 999);
  assert.deepEqual(changeQuantity(one, "DEMO-01", -1), {});
});
