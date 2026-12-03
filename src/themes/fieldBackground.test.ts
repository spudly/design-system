/**
 * Contract test for the field fill (#971).
 *
 * Stephen's ruling (2026-12-03, from the production sign-in
 * screenshot): text fields carry a background of their own —
 * white in light mode — instead of filling with $surface, the
 * exact token the auth pages paint, which made the Email and
 * Password fields read as transparent on the cream page. The
 * fill is the `fieldBackground` semantic role (the
 * footerBackground #857 precedent: a named role per theme,
 * consumed by the components, never a raw color).
 *
 * The contract:
 * 1. Every brand theme's light semantic fieldBackground is
 *    white (#ffffff), distinct from Warm Harvest's cream
 *    surface (#FBF4E8).
 * 2. The registered Tamagui themes carry the role: white in
 *    light, and in dark a fill visibly distinct from both the
 *    dark surface and the dark background.
 * 3. Source: the field family sharing the StyledInput pattern
 *    (TextField, TextAreaField, SearchField, SelectField,
 *    NumberStepper, AutocompletePicker's frame) fills with
 *    $fieldBackground.
 *
 * Run against the built output: `npm run build` first (the
 * `test` script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../test/internalDist.js";

type BrandTheme = {
  semantic: { fieldBackground: string; surface: string };
};

const { baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as {
    baseTheme: BrandTheme;
    eciperayTheme: BrandTheme;
    memorizeTheme: BrandTheme;
    createTamaguiConfig: (theme: BrandTheme) => {
      themes: {
        light: { fieldBackground: { val: string } };
        dark: {
          fieldBackground: { val: string };
          surface: { val: string };
          background: { val: string };
        };
      };
    };
  };

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
function readCode(rel: string) {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

void test("every brand theme's light field fill is white (#971)", () => {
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

void test("the field family fills with $fieldBackground (#971)", () => {
  const fieldFiles = [
    "src/widgets/form/TextField.tsx",
    "src/widgets/form/TextAreaField.tsx",
    "src/widgets/form/SearchField.tsx",
    "src/widgets/form/SelectField.tsx",
    "src/widgets/form/NumberStepper.tsx",
    "src/widgets/form/AutocompletePicker.tsx",
  ];
  for (const rel of fieldFiles) {
    assert.match(
      readCode(rel),
      /backgroundColor: "\$fieldBackground"/,
      `${rel} must fill with the $fieldBackground role, not the page's $surface`,
    );
  }
});
