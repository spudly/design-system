/** Per-module test for radii (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { radii } from "./radii.js";

void test("radii pins the exact scale", () => {
  assert.deepEqual(radii, {
    zero: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
    image: 12,
    imageSm: 8,
  });
});

void test("component steps strictly increase from zero to full", () => {
  assert.ok(radii.zero < radii.sm);
  assert.ok(radii.sm < radii.md);
  assert.ok(radii.md < radii.lg);
  assert.ok(radii.lg < radii.xl);
  assert.ok(radii.xl < radii.full);
});

void test("image steps reuse the component steps imagery shares with chrome", () => {
  assert.equal(radii.image, radii.lg);
  assert.equal(radii.imageSm, radii.md);
});

void test("every radius is a non-negative finite number", () => {
  for (const value of Object.values(radii)) {
    assert.ok(Number.isFinite(value) && value >= 0);
  }
});
