/** Shared harness for the per-module tests split from themeFonts.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadInternalDist } from "./internalDist.js";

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


export type FontFamilySurface = {
  sans: string;
  sansNative: string;
  sansNativeAndroid: string;
  serif: string;
  sansNativeFaces: Record<string, string>;
  sansNativeAndroidFaces: Record<string, string>;
};

export type TypographySurface = { fontFamily: FontFamilySurface };

export type ThemeSurface = { tokens: { typography: TypographySurface } };

export type DistSurface = {
  tokens: { typography: TypographySurface };
  baseTheme: ThemeSurface;
  eciperayTheme: ThemeSurface;
  memorizeTheme: ThemeSurface;
};

export const { tokens, baseTheme, eciperayTheme, memorizeTheme } =
  (await loadInternalDist()) as unknown as DistSurface;

/**
 * The static per-weight faces every native registration declares
 * (#326): the four numeric weights plus the React Native fontWeight
 * keyword aliases (`normal`/`bold`), which Tamagui's native face
 * lookup can key on unnormalized.
 */
export const EXPECTED_FACES = {
  "400": "UiSans",
  "500": "UiSans-Medium",
  "600": "UiSans-SemiBold",
  "700": "UiSans-Bold",
  normal: "UiSans",
  bold: "UiSans-Bold",
};

