/** Shared harness for the per-module tests split from displayFont.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadInternalDist } from "./internalDist.js";

/**
 * Contract test for spudly/design-system#851: serif display type
 * for Eciperay page/recipe titles, at the typography-token level.
 *
 * The contract:
 * 1. The base `display` role mirrors the `sans` role on every
 *    platform (web stack, native names, and the static per-weight
 *    faces, #326) — a theme that declares no display override
 *    keeps today's sans titles.
 * 2. Warm Harvest (Eciperay) overrides ONLY the display role, to
 *    the existing serif stack: web leads with Georgia, the iOS
 *    name is "Georgia", the Android name is the generic "serif",
 *    and no per-weight faces are declared (Georgia is a system
 *    serif; the base role's UiSans faces must not carry over).
 *    Its `sans` and `verse` roles are untouched.
 * 3. Quiet Dawn (Memorize) declares no display override: its
 *    display role is the base sans-mirroring role — in particular
 *    its titles do NOT take the verse role's Alegreya.
 * 4. The registered Tamagui `display` font follows the brand
 *    config: a config built from eciperayTheme carries the serif
 *    family, one built from memorizeTheme or baseTheme carries
 *    the sans family, and the `heading` font is the display font.
 * 5. Display title weights follow the same per-brand pattern:
 *    the base `displayFontWeight` tokens carry the standard steps
 *    (semibold 600 / bold 700, identical to `fontWeight`); Warm
 *    Harvest overrides both title steps to the medium step (500)
 *    — Georgia's two faces make the intermediate semibold step
 *    render as bold, so medium is the first step that visibly
 *    lightens its serif titles (Stephen, 2026-11-25); Quiet Dawn
 *    declares no override. The registered `display` font's weight
 *    scale carries the brand's steps in its semibold/bold slots;
 *    the `body` font's scale keeps the standard steps under every
 *    brand.
 *
 * Assertions are on token values and registered config behavior
 * (imports only — no source scans).
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */


export type TestFontFamily = {
  display: string; sans: string; serif: string; verse: string; displayNative: string; sansNative: string;
  displayNativeAndroid: string; sansNativeAndroid: string; displayNativeFaces: string[] | undefined;
  sansNativeFaces: string[] | undefined; displayNativeAndroidFaces: string[] | undefined; sansNativeAndroidFaces: string[] | undefined;
};
export type TestTypography = { fontFamily: TestFontFamily; fontWeight: Record<string, number>; displayFontWeight: Record<string, number> };
export type TestTheme = { tokens: { typography: TestTypography } };
export type TestFont = { family: string; weight: Record<string, { val: string } | string> };
export type TestDist = {
  tokens: { typography: TestTypography }; baseTheme: TestTheme; eciperayTheme: TestTheme; memorizeTheme: TestTheme;
  createTamaguiConfig: (theme: TestTheme) => { fonts: { display: TestFont; heading: TestFont; body: TestFont } };
};

export const dist: TestDist = (await loadInternalDist()) as unknown as TestDist;
export const { tokens, baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } = dist;

export function weightStep(font: unknown, key: string): string {
  const weight = (font as { weight: Record<string, { val: string } | string> }).weight[key];
  return typeof weight === "string" ? weight : weight.val;
}

