/* eslint-disable test-colocation/exact-base-name -- multi-theme contract test: it pins the font contract across every theme defined in this directory, so no single sibling theme module is its subject; colocated in src/themes with the themes it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for spudly/design-system#65: Raleway is the font
 * for all themes.
 *
 * Headings and body both resolve through the `sans` role (the
 * Tamagui registration uses one font for body and heading — see
 * buildBrandFonts), so pinning the `sans` role pins both. The
 * contract:
 * 1. The base token stack leads with Raleway, and the native and
 *    Android single names are exactly "UiSans" (apps register the
 *    renamed static instances under that name — the instances are
 *    modified versions of Raleway, whose OFL license reserves the
 *    "Raleway" name against modified versions; a different name
 *    here would silently fall back to the platform default sans).
 * 2. Every theme (base, Warm Harvest, Quiet Dawn) resolves its
 *    `sans` role to the same Raleway values — no per-theme UI
 *    stack survives (Warm Harvest was Georgia, Quiet Dawn was
 *    Avenir Next).
 * 3. The `serif` role is untouched: verse/reading text is the
 *    deliberate exception to the Raleway rule (Memorize verse
 *    text gets Alegreya in #66, not Raleway here).
 * 4. Both native platforms declare the static per-weight faces
 *    (#326): apps register one static font per DS weight under
 *    the declared names, so no platform resolves a weight
 *    numerically against the variable font — Android's numeric
 *    resolution of the medium weight rendered nondeterministically
 *    across app launches.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both). Converted in #733 tranche 3: the former source
 * scan for hardcoded fontFamily literals was deleted — a literal in
 * a component is not runtime-observable from the built themes, and
 * the token values themselves are pinned by the tests above. The
 * preview-head.html read below is a config-file read, not a JS/TS
 * source read, and stays.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";
import { loadInternalDist } from "../../test/internalDist.js";

type FontFamilySurface = {
  sans: string;
  sansNative: string;
  sansNativeAndroid: string;
  serif: string;
  sansNativeFaces: Record<string, string>;
  sansNativeAndroidFaces: Record<string, string>;
};

type TypographySurface = { fontFamily: FontFamilySurface };

type ThemeSurface = { tokens: { typography: TypographySurface } };

type DistSurface = {
  tokens: { typography: TypographySurface };
  baseTheme: ThemeSurface;
  eciperayTheme: ThemeSurface;
  memorizeTheme: ThemeSurface;
};

const { tokens, baseTheme, eciperayTheme, memorizeTheme } =
  (await loadInternalDist()) as unknown as DistSurface;

void test("the base sans stack leads with Raleway on every platform", () => {
  const { fontFamily } = tokens.typography;
  assert.ok(
    fontFamily.sans.startsWith("Raleway,"),
    `web stack must lead with Raleway, got: ${fontFamily.sans}`,
  );
  assert.equal(fontFamily.sansNative, "UiSans");
  assert.equal(fontFamily.sansNativeAndroid, "UiSans");
});

/**
 * The static per-weight faces every native registration declares
 * (#326): the four numeric weights plus the React Native fontWeight
 * keyword aliases (`normal`/`bold`), which Tamagui's native face
 * lookup can key on unnormalized.
 */
const EXPECTED_FACES = {
  "400": "UiSans",
  "500": "UiSans-Medium",
  "600": "UiSans-SemiBold",
  "700": "UiSans-Bold",
  normal: "UiSans",
  bold: "UiSans-Bold",
};

void test("all themes resolve the sans role to the base Raleway values", () => {
  const base = baseTheme.tokens.typography.fontFamily;
  assert.deepEqual(base.sansNativeFaces, EXPECTED_FACES, "base iOS faces must be the static faces");
  assert.deepEqual(
    base.sansNativeAndroidFaces,
    EXPECTED_FACES,
    "base Android faces must be the static faces",
  );
  const themePairs: [string, ThemeSurface][] = [
    ["eciperayTheme", eciperayTheme],
    ["memorizeTheme", memorizeTheme],
  ];
  for (const [name, theme] of themePairs) {
    const family = theme.tokens.typography.fontFamily;
    assert.equal(family.sans, base.sans, `${name} web stack must be the base Raleway stack`);
    assert.equal(family.sansNative, "UiSans", `${name} native name must be UiSans`);
    assert.equal(family.sansNativeAndroid, "UiSans", `${name} Android name must be UiSans`);
    assert.deepEqual(
      family.sansNativeFaces,
      EXPECTED_FACES,
      `${name} must declare the static per-weight faces for iOS (#326)`,
    );
    assert.deepEqual(
      family.sansNativeAndroidFaces,
      EXPECTED_FACES,
      `${name} must declare the static per-weight faces for Android (#326)`,
    );
  }
});

void test("the serif verse role is unchanged by the Raleway adoption", () => {
  assert.equal(tokens.typography.fontFamily.serif, "Georgia, 'Times New Roman', serif");
});

void test("Storybook loads Raleway so stories render the real typeface", () => {
  const head = readRepoFile(".storybook/preview-head.html");
  assert.match(head, /family=Raleway/, "preview-head must load Raleway from Google Fonts");
});
