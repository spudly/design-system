/** Per-module tests split from masteryAccent.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as masteryAccent from "../../test/masteryAccentShared.js";
import * as displayFont from "../../test/displayFontShared.js";
import * as verseFont from "../../test/verseFontShared.js";
import { colorDistance, contrast } from "../../test/colorContrast.js";
import * as themeBackgrounds from "../../test/themeBackgroundsShared.js";

void test("the registered Memorize light theme carries the gold accent", () => {
  const { memorizeTheme, createTamaguiConfig } = masteryAccent;
  const config = createTamaguiConfig(memorizeTheme);
  assert.equal(
    config.themes.light.accent.val,
    "#b45309",
    "the $accent the mastery tone/variant fills resolve through is the gold",
  );
});

void test("Quiet Dawn keeps the base (sans) display role — no Alegreya titles", () => {
  const { tokens, memorizeTheme } = displayFont;
  const family = memorizeTheme.tokens.typography.fontFamily;
  assert.equal(family.display, tokens.typography.fontFamily.display);
  assert.equal(family.displayNative, "UiSans");
  assert.equal(family.displayNativeAndroid, "UiSans");
  assert.ok(
    !family.display.includes("Alegreya"),
    `Quiet Dawn display stack must not take the verse family, got: ${family.display}`,
  );
});

void test("Quiet Dawn overrides the verse role to Alegreya and nothing else", () => {
  const { tokens, memorizeTheme } = verseFont;
  const family = memorizeTheme.tokens.typography.fontFamily;
  assert.ok(
    family.verse.startsWith("Alegreya,"),
    `Quiet Dawn web verse stack must lead with Alegreya, got: ${family.verse}`,
  );
  assert.equal(family.verseNative, "Alegreya");
  assert.equal(family.verseNativeAndroid, "Alegreya");
  // The UI roles are untouched: the UiSans family (Raleway instances)
  // still governs headings/body.
  assert.equal(family.sans, tokens.typography.fontFamily.sans);
  assert.equal(family.sansNative, "UiSans");
});

void test("Quiet Dawn text keeps AA contrast on the brief background", () => {
  const { memorizeTheme } = themeBackgrounds;
  const { background, surface, text, textMuted } = memorizeTheme.semantic;
  assert.ok(contrast(text, background) >= 7, `text contrast ${contrast(text, background)}`);
  assert.ok(
    contrast(textMuted, background) >= 4.5,
    `muted text contrast ${contrast(textMuted, background)}`,
  );
  assert.ok(
    colorDistance(surface, background) >= 15,
    "white surface must stay distinguishable from the background",
  );
});

void test("the registered Quiet Dawn light theme carries the new background", () => {
  const { memorizeTheme, createTamaguiConfig } = themeBackgrounds;
  const config = createTamaguiConfig(memorizeTheme);
  assert.equal(config.themes.light.background.val, "#faf8f2");
});
