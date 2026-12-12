/** Per-module tests split from masteryAccent.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { contrast } from "../../test/colorContrast.js";
import * as masteryAccent from "../../test/masteryAccentShared.js";
import { readRepoFile } from "../../test/sourceRead.js";
import * as themeFonts from "../../test/themeFontsShared.js";
import type { ThemeSurface } from "../../test/themeFontsShared.js";
import * as displayFont from "../../test/displayFontShared.js";
import * as verseFont from "../../test/verseFontShared.js";
import * as themeBackgrounds from "../../test/themeBackgroundsShared.js";
import * as fieldBackground from "../../test/fieldBackgroundShared.js";

void test("each brand theme's semantic accent is its brief value", () => {
  const { eciperayTheme, memorizeTheme } = masteryAccent;
  assert.equal(
    memorizeTheme.semantic.accent,
    "#b45309",
    "Memorize's accent is the brief's muted gold reserved for progress/mastery",
  );
  assert.equal(
    eciperayTheme.semantic.accent,
    "#5f6f52",
    "Eciperay's accent is its sage, so its mastery surfaces follow the same role",
  );
});

void test("the white mastery label keeps AA contrast on each theme's accent", () => {
  const { eciperayTheme, memorizeTheme } = masteryAccent;
  for (const [name, theme] of [
    ["Memorize", memorizeTheme],
    ["Eciperay", eciperayTheme],
  ] as const) {
    assert.ok(
      contrast("#ffffff", theme.semantic.accent) >= 4.5,
      `${name}: white label on accent contrast ${contrast("#ffffff", theme.semantic.accent)}`,
    );
    assert.ok(
      contrast(theme.semantic.accent, theme.semantic.background) >= 3,
      `${name}: accent on background contrast ${contrast(theme.semantic.accent, theme.semantic.background)}`,
    );
  }
});

void test("the base sans stack leads with Raleway on every platform", () => {
  const { tokens } = themeFonts;
  const { fontFamily } = tokens.typography;
  assert.ok(
    fontFamily.sans.startsWith("Raleway,"),
    `web stack must lead with Raleway, got: ${fontFamily.sans}`,
  );
  assert.equal(fontFamily.sansNative, "UiSans");
  assert.equal(fontFamily.sansNativeAndroid, "UiSans");
});

void test("all themes resolve the sans role to the base Raleway values", () => {
  const { baseTheme, eciperayTheme, memorizeTheme, EXPECTED_FACES } = themeFonts;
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
  const { tokens } = themeFonts;
  assert.equal(tokens.typography.fontFamily.serif, "Georgia, 'Times New Roman', serif");
});

void test("Storybook loads Raleway so stories render the real typeface", () => {
  const head = readRepoFile("apps/storybook-web/.storybook/preview-head.html");
  assert.match(head, /family=Raleway/, "preview-head must load Raleway from Google Fonts");
});

void test("the base display role mirrors the sans role on every platform", () => {
  const { tokens, baseTheme } = displayFont;
  const { fontFamily } = tokens.typography;
  assert.equal(fontFamily.display, fontFamily.sans);
  assert.equal(fontFamily.displayNative, fontFamily.sansNative);
  assert.equal(fontFamily.displayNativeAndroid, fontFamily.sansNativeAndroid);
  assert.deepEqual(fontFamily.displayNativeFaces, fontFamily.sansNativeFaces);
  assert.deepEqual(fontFamily.displayNativeAndroidFaces, fontFamily.sansNativeAndroidFaces);
  assert.equal(baseTheme.tokens.typography.fontFamily.display, fontFamily.display);
});

void test("the registered display font follows the brand config", () => {
  const { baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } = displayFont;
  // The registered family is platform-resolved (web stack in this
  // environment; a single native name on device), so assert on the
  // leading family rather than one platform's exact form.
  const eciperayConfig = createTamaguiConfig(eciperayTheme);
  assert.ok(
    eciperayConfig.fonts.display.family.startsWith("Georgia"),
    `Eciperay config display font must lead with Georgia, got: ${eciperayConfig.fonts.display.family}`,
  );
  assert.equal(
    eciperayConfig.fonts.heading.family,
    eciperayConfig.fonts.display.family,
    "the heading font is the display font",
  );

  const memorizeConfig = createTamaguiConfig(memorizeTheme);
  assert.ok(
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean assertion disjunction; ?? does not apply to booleans.
    memorizeConfig.fonts.display.family.startsWith("Raleway") ||
      memorizeConfig.fonts.display.family === "UiSans",
    `Memorize config display font must stay on the UI sans, got: ${memorizeConfig.fonts.display.family}`,
  );
  assert.ok(
    !memorizeConfig.fonts.display.family.includes("Alegreya"),
    `Memorize config display font must not be Alegreya, got: ${memorizeConfig.fonts.display.family}`,
  );

  const baseConfig = createTamaguiConfig(baseTheme);
  assert.equal(baseConfig.fonts.display.family, baseConfig.fonts.body.family);
});

void test("display title weights: base steps standard, Warm Harvest at medium, Quiet Dawn inherits", () => {
  const { tokens, baseTheme, eciperayTheme, memorizeTheme } = displayFont;
  const { fontWeight, displayFontWeight } = tokens.typography;
  assert.equal(displayFontWeight.semibold, fontWeight.semibold);
  assert.equal(displayFontWeight.bold, fontWeight.bold);
  assert.deepEqual(baseTheme.tokens.typography.displayFontWeight, displayFontWeight);
  const warmHarvest = eciperayTheme.tokens.typography.displayFontWeight;
  assert.equal(warmHarvest.semibold, fontWeight.medium);
  assert.equal(warmHarvest.bold, fontWeight.medium);
  assert.deepEqual(memorizeTheme.tokens.typography.displayFontWeight, displayFontWeight);
});

void test("the registered display font's weight scale carries the brand's title steps", () => {
  const { tokens, eciperayTheme, memorizeTheme, createTamaguiConfig, weightStep } = displayFont;
  const { fontWeight } = tokens.typography;
  const eciperayConfig = createTamaguiConfig(eciperayTheme);
  assert.equal(weightStep(eciperayConfig.fonts.display, "3"), String(fontWeight.medium));
  assert.equal(weightStep(eciperayConfig.fonts.display, "4"), String(fontWeight.medium));
  // The body font's scale keeps the standard steps under the same brand.
  assert.equal(weightStep(eciperayConfig.fonts.body, "3"), String(fontWeight.semibold));
  assert.equal(weightStep(eciperayConfig.fonts.body, "4"), String(fontWeight.bold));

  const memorizeConfig = createTamaguiConfig(memorizeTheme);
  assert.equal(weightStep(memorizeConfig.fonts.display, "3"), String(fontWeight.semibold));
  assert.equal(weightStep(memorizeConfig.fonts.display, "4"), String(fontWeight.bold));
});

void test("the base verse role is the serif stack on every platform", () => {
  const { tokens, baseTheme } = verseFont;
  const { fontFamily } = tokens.typography;
  assert.equal(fontFamily.verse, "Georgia, 'Times New Roman', serif");
  assert.equal(fontFamily.verseNative, "Georgia");
  assert.equal(fontFamily.verseNativeAndroid, "serif");
  assert.equal(baseTheme.tokens.typography.fontFamily.verse, fontFamily.verse);
});

void test("the registered verse font follows the brand config", () => {
  const { eciperayTheme, memorizeTheme, createTamaguiConfig } = verseFont;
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

void test("each brand theme carries its exact brief background", () => {
  const { eciperayTheme, memorizeTheme } = themeBackgrounds;
  assert.equal(eciperayTheme.semantic.background, "#faf6f0", "Warm Harvest keeps its warm cream");
  assert.equal(
    memorizeTheme.semantic.background,
    "#faf8f2",
    "Quiet Dawn carries the brief's warm paper (#849)",
  );
});

void test("every brand theme's light field fill is white (#971)", () => {
  const { baseTheme, eciperayTheme, memorizeTheme } = fieldBackground;
  for (const theme of [baseTheme, eciperayTheme, memorizeTheme]) {
    assert.equal(theme.semantic.fieldBackground, "#ffffff");
  }
  assert.notEqual(
    eciperayTheme.semantic.fieldBackground,
    eciperayTheme.semantic.surface,
    "the field fill must differ from the Warm Harvest cream the auth pages paint",
  );
});

void test("the registered themes carry the field fill in both modes (#971)", () => {
  const { eciperayTheme, createTamaguiConfig } = fieldBackground;
  const config = createTamaguiConfig(eciperayTheme);
  assert.equal(config.themes.light.fieldBackground.val, "#ffffff");
  const dark = config.themes.dark;
  assert.notEqual(dark.fieldBackground.val, dark.surface.val, "dark fill distinct from surface");
  assert.notEqual(
    dark.fieldBackground.val,
    dark.background.val,
    "dark fill distinct from background",
  );
});

void test("SSR: the field family renders with the field fill in light mode (#971)", async () => {
  const { eciperayTheme, createTamaguiConfig, renderField, renderedBackgrounds, FIELD_NAMES } = fieldBackground;
  // Tamagui emits theme colors as CSS variables: the rendered
  // declaration is `background-color: var(--fieldBackground)`,
  // and the light theme defines that variable as white (pinned
  // by the contract tests above). Before #971 the same render
  // carried var(--surface) — the exact cream the auth pages
  // paint, so the fields read as transparent.
  // SelectField is the exception in FORM, not in value (#991):
  // its web control is a native <select>, which cannot take
  // Tamagui style props, so the component resolves the same
  // theme role to its concrete value inline — the rendered
  // declaration is that value (#ffffff in light), asserted
  // against the registered theme's fieldBackground.
  const lightFill = createTamaguiConfig(eciperayTheme).themes.light.fieldBackground.val;
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "light");
    const expected = name === "SelectField" ? lightFill : "var(--fieldBackground)";
    assert.ok(
      renderedBackgrounds(html).includes(expected),
      `${name} must render with the $fieldBackground fill in light mode (white per the theme contract) — not the page's $surface`,
    );
  }
});

void test("SSR: the field family renders with the field fill in dark mode (#971)", async () => {
  const { eciperayTheme, createTamaguiConfig, renderField, renderedBackgrounds, FIELD_NAMES } = fieldBackground;
  // Same rendered role; the dark theme defines the variable as
  // the distinct gray step pinned by the contract tests above.
  // SelectField carries that step's concrete value inline (#991,
  // see the light test).
  const darkFill = createTamaguiConfig(eciperayTheme).themes.dark.fieldBackground.val;
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "dark");
    const expected = name === "SelectField" ? darkFill : "var(--fieldBackground)";
    assert.ok(
      renderedBackgrounds(html).includes(expected),
      `${name} must render with the $fieldBackground fill in dark mode (the distinct dark step per the theme contract) — not the page's $surface`,
    );
  }
});
