/** Per-module test for the tokens barrel (#1032 tranche 5). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { colors } from "./colors.js";
import { radii } from "./radii.js";
import { shadows } from "./shadows.js";
import { spacing } from "./spacing.js";
import { typography } from "./typography.js";

import { tokens } from "./index.js";

void test("tokens carries exactly the five token groups in order", () => {
  assert.deepEqual(Object.keys(tokens), ["colors", "typography", "spacing", "radii", "shadows"]);
});

void test("tokens re-exports each submodule's object by identity, not a copy", () => {
  assert.equal(tokens.colors, colors);
  assert.equal(tokens.typography, typography);
  assert.equal(tokens.spacing, spacing);
  assert.equal(tokens.radii, radii);
  assert.equal(tokens.shadows, shadows);
});
