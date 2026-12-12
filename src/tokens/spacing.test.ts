/** Per-module test for spacing (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { spacing } from "./spacing.js";

void test("spacing pins the exact scale", () => {
  assert.deepEqual(spacing, {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
  });
});

void test("every step is its key times the 4px base unit", () => {
  for (const [key, value] of Object.entries(spacing)) {
    assert.equal(value, Number(key) * 4, `spacing step ${key} drifted off the 4px base unit`);
  }
});

void test("values strictly increase along the scale", () => {
  const values = Object.values(spacing);
  for (let i = 1; i < values.length; i += 1) {
    const prev = values[i - 1];
    const curr = values[i];
    assert.ok(prev !== undefined && curr !== undefined && curr > prev);
  }
});
