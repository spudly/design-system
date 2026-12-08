/** Per-module tests split from displayFont.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as displayFont from "../../test/displayFontShared.js";
import * as verseFont from "../../test/verseFontShared.js";

void test("Warm Harvest overrides the display role to the serif stack and nothing else", () => {
  const { tokens, eciperayTheme } = displayFont;
  const family = eciperayTheme.tokens.typography.fontFamily;
  assert.equal(family.display, "Georgia, 'Times New Roman', serif");
  assert.equal(family.display, tokens.typography.fontFamily.serif);
  assert.equal(family.displayNative, "Georgia");
  assert.equal(family.displayNativeAndroid, "serif");
  assert.equal(family.displayNativeFaces, undefined);
  assert.equal(family.displayNativeAndroidFaces, undefined);
  // The UI and verse roles are untouched.
  assert.equal(family.sans, tokens.typography.fontFamily.sans);
  assert.equal(family.sansNative, "UiSans");
  assert.equal(family.verse, tokens.typography.fontFamily.verse);
});

void test("Warm Harvest keeps the base verse stack", () => {
  const { tokens, eciperayTheme } = verseFont;
  const family = eciperayTheme.tokens.typography.fontFamily;
  assert.equal(family.verse, tokens.typography.fontFamily.verse);
  assert.equal(family.verseNative, "Georgia");
});
