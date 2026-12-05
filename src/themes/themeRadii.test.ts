/**
 * Contract test for per-theme radii (#1044).
 *
 * Radii are theme-level: each brand theme carries its own scale in
 * its tokens, and the registered Tamagui themes carry the scale as
 * the `$radius*` values components reference.
 *
 * The contract:
 * 1. Eciperay squares its component steps (sm/md/lg/xl = 0) while
 *    its image steps and `full` keep the base values.
 * 2. Memorize carries the base scale exactly.
 * 3. Each brand's registered Tamagui light theme carries that
 *    brand's steps as its radius theme values, and the config's
 *    numeric radius token scale follows the brand too.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../test/internalDist.js";

type RadiiScale = {
  zero: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
  image: number;
  imageSm: number;
};
type BrandTheme = { tokens: { radii: RadiiScale } };
type ThemeValue = { val: string };
type Config = {
  themes: {
    light: {
      radiusSm: ThemeValue;
      radiusMd: ThemeValue;
      radiusLg: ThemeValue;
      radiusXl: ThemeValue;
      radiusImage: ThemeValue;
      radiusImageSm: ThemeValue;
    };
  };
  tokens: { radius: Record<string, { val: number }> };
};

const { eciperayTheme, memorizeTheme, baseTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as {
    eciperayTheme: BrandTheme;
    memorizeTheme: BrandTheme;
    baseTheme: BrandTheme;
    createTamaguiConfig: (theme: BrandTheme) => Config;
  };

void test("Eciperay squares its component steps and keeps image rounding", () => {
  const radii = eciperayTheme.tokens.radii;
  assert.equal(radii.sm, 0);
  assert.equal(radii.md, 0);
  assert.equal(radii.lg, 0);
  assert.equal(radii.xl, 0);
  assert.equal(radii.image, 12, "hero/banner imagery keeps its rounded corners");
  assert.equal(radii.imageSm, 8, "row imagery keeps its rounded corners");
  assert.equal(radii.full, 9999, "circular shapes stay circular");
  assert.equal(radii.zero, 0);
});

void test("Memorize carries the base radius scale exactly", () => {
  assert.deepEqual(memorizeTheme.tokens.radii, baseTheme.tokens.radii);
  assert.deepEqual(baseTheme.tokens.radii, {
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

void test("the registered Tamagui themes carry each brand's radius steps", () => {
  const eciperay = createTamaguiConfig(eciperayTheme);
  assert.equal(eciperay.themes.light.radiusMd.val, "0px");
  assert.equal(eciperay.themes.light.radiusLg.val, "0px");
  assert.equal(eciperay.themes.light.radiusImage.val, "12px");
  assert.equal(eciperay.themes.light.radiusImageSm.val, "8px");
  const memorize = createTamaguiConfig(memorizeTheme);
  assert.equal(memorize.themes.light.radiusSm.val, "4px");
  assert.equal(memorize.themes.light.radiusMd.val, "8px");
  assert.equal(memorize.themes.light.radiusLg.val, "12px");
  assert.equal(memorize.themes.light.radiusXl.val, "16px");
  assert.equal(memorize.themes.light.radiusImage.val, "12px");
});

void test("the numeric radius token scale follows the brand theme", () => {
  const eciperay = createTamaguiConfig(eciperayTheme);
  assert.equal(eciperay.tokens.radius[2]?.val, 0);
  const memorize = createTamaguiConfig(memorizeTheme);
  assert.equal(memorize.tokens.radius[2]?.val, 8);
});
