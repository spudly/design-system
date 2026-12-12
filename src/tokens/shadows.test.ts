/** Per-module test for shadows (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { shadows } from "./shadows.js";

void test("shadows pins the exact steps", () => {
  assert.deepEqual(shadows, {
    none: {
      shadowColor: "transparent",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
    },
    lg: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.16,
      shadowRadius: 12,
      elevation: 6,
    },
  });
});

void test("the none step is fully transparent and flat", () => {
  assert.equal(shadows.none.shadowColor, "transparent");
  assert.equal(shadows.none.shadowOpacity, 0);
  assert.equal(shadows.none.shadowRadius, 0);
  assert.equal(shadows.none.elevation, 0);
  assert.deepEqual(shadows.none.shadowOffset, { width: 0, height: 0 });
});

void test("opacity, radius, elevation, and offset height strictly increase across steps", () => {
  const steps = [shadows.none, shadows.sm, shadows.md, shadows.lg];
  for (let i = 1; i < steps.length; i += 1) {
    const prev = steps[i - 1];
    const curr = steps[i];
    assert.ok(prev && curr);
    assert.ok(curr.shadowOpacity > prev.shadowOpacity);
    assert.ok(curr.shadowRadius > prev.shadowRadius);
    assert.ok(curr.elevation > prev.elevation);
    assert.ok(curr.shadowOffset.height > prev.shadowOffset.height);
    assert.equal(curr.shadowOffset.width, 0, "shadows fall straight down");
  }
});

void test("every visible step casts a black shadow with opacity inside (0, 1]", () => {
  for (const step of [shadows.sm, shadows.md, shadows.lg]) {
    assert.equal(step.shadowColor, "#000000");
    assert.ok(step.shadowOpacity > 0 && step.shadowOpacity <= 1);
  }
});
