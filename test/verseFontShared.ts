/** Shared harness for the per-module tests split from verseFont.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadInternalDist } from "./internalDist.js";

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


export type FontFamily = {
  verse: string;
  verseNative: string;
  verseNativeAndroid: string;
  sans: string;
  sansNative: string;
};

export type ThemeSurface = { tokens: { typography: { fontFamily: FontFamily } } };

export type DistSurface = {
  tokens: { typography: { fontFamily: FontFamily } };
  baseTheme: ThemeSurface;
  eciperayTheme: ThemeSurface;
  memorizeTheme: ThemeSurface;
  createTamaguiConfig: (theme: ThemeSurface) => { fonts: { verse: { family: string } } };
};

export const { tokens, baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as DistSurface;

