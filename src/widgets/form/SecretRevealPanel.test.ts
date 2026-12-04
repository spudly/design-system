/**
 * Voice-slot pins for SecretRevealPanel (#539 tranche 1d): the
 * panel's title, copy label, show-once hint, and dismiss label
 * come from the app-supplied voice object — the DS ships no
 * default strings — while the title and copyLabel props still
 * override their slots when a caller passes them.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/form/SecretRevealPanel.tsx");

void test("SecretRevealPanel reads its text from the voice object", () => {
  assert.match(code, /useVoice\(\)/);
  assert.match(code, /voice\.secretRevealPanel\.title/);
  assert.match(code, /voice\.secretRevealPanel\.copyLabel/);
  assert.match(code, /voice\.secretRevealPanel\.hint/);
  assert.match(code, /voice\.secretRevealPanel\.dismissLabel/);
});

void test("SecretRevealPanel carries no hard-coded copy defaults", () => {
  assert.doesNotMatch(code, /"Your secret"/);
  assert.doesNotMatch(code, /"Copy"/);
  assert.doesNotMatch(code, /Copy it now/);
  assert.doesNotMatch(code, />\s*Dismiss\s*</);
});

void test("the title and copyLabel props override the voice slots", () => {
  assert.match(code, /title \?\? voice\.secretRevealPanel\.title/);
  assert.match(code, /copyLabel \?\? voice\.secretRevealPanel\.copyLabel/);
});
