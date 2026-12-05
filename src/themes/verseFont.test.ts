/* eslint-disable test-colocation/exact-base-name -- multi-theme contract test: it pins the verse-font contract across every theme defined in this directory, so no single sibling theme module is its subject; colocated in src/themes with the themes it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for spudly/design-system#66: Alegreya for verse
 * text in the Memorize (Quiet Dawn) theme.
 *
 * The contract:
 * 1. The base `verse` role is the existing serif stack (Georgia) on
 *    every platform — themes that declare no verse override keep
 *    today's rendering.
 * 2. Quiet Dawn's tokens override ONLY the verse role: the web stack
 *    leads with Alegreya and both native names are exactly
 *    "Alegreya" (the Memorize app bundles/registers the font under
 *    that name; a different name would silently fall back). Its UI
 *    (`sans`) role stays Raleway (#65).
 * 3. Warm Harvest's verse role is the base stack — Alegreya is a
 *    Memorize-only exception.
 * 4. The registered Tamagui `verse` font follows the brand config:
 *    a config built from memorizeTheme carries Alegreya, one built
 *    from eciperayTheme carries the base serif family.
 * Converted in #733 tranche 3: the former source scan asserting
 * VerseText/Text reference `$verse` was deleted — which font token a
 * styled component references is not runtime-observable, and the
 * registered-font contract itself is pinned by test 4 above against
 * the built config.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../test/internalDist.js";

type FontFamily = {
  verse: string;
  verseNative: string;
  verseNativeAndroid: string;
  sans: string;
  sansNative: string;
};

type ThemeSurface = { tokens: { typography: { fontFamily: FontFamily } } };

type DistSurface = {
  tokens: { typography: { fontFamily: FontFamily } };
  baseTheme: ThemeSurface;
  eciperayTheme: ThemeSurface;
  memorizeTheme: ThemeSurface;
  createTamaguiConfig: (theme: ThemeSurface) => { fonts: { verse: { family: string } } };
};

const { tokens, baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as DistSurface;

void test("the base verse role is the serif stack on every platform", () => {
  const { fontFamily } = tokens.typography;
  assert.equal(fontFamily.verse, "Georgia, 'Times New Roman', serif");
  assert.equal(fontFamily.verseNative, "Georgia");
  assert.equal(fontFamily.verseNativeAndroid, "serif");
  assert.equal(baseTheme.tokens.typography.fontFamily.verse, fontFamily.verse);
});

void test("Quiet Dawn overrides the verse role to Alegreya and nothing else", () => {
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

void test("Warm Harvest keeps the base verse stack", () => {
  const family = eciperayTheme.tokens.typography.fontFamily;
  assert.equal(family.verse, tokens.typography.fontFamily.verse);
  assert.equal(family.verseNative, "Georgia");
});

void test("the registered verse font follows the brand config", () => {
  // The registered family is platform-resolved (web stack in this
  // environment; a single native name on device), so assert on the
  // leading family rather than one platform's exact form.
  const memorizeConfig = createTamaguiConfig(memorizeTheme);
  assert.ok(
    memorizeConfig.fonts.verse.family.startsWith("Alegreya"),
    `Memorize config verse font must lead with Alegreya, got: ${memorizeConfig.fonts.verse.family}`,
  );
  const eciperayConfig = createTamaguiConfig(eciperayTheme);
  assert.ok(
    !eciperayConfig.fonts.verse.family.includes("Alegreya"),
    `Eciperay config verse font must stay on the base serif stack, got: ${eciperayConfig.fonts.verse.family}`,
  );
  assert.ok(
    eciperayConfig.fonts.verse.family.startsWith("Georgia"),
    `Eciperay config verse font must lead with Georgia, got: ${eciperayConfig.fonts.verse.family}`,
  );
});
