/** Shared harness for the per-module tests split from themeBackgrounds.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadInternalDist } from "./internalDist.js";

/**
 * Contract test for the brand themes' body backgrounds.
 *
 * History: #68 required Warm Harvest and Quiet Dawn to carry
 * genuinely distinct backgrounds (Quiet Dawn took a cool dawn tint
 * so the two themes would not share near-identical warm
 * off-whites). #849 (Stephen's brief-wins call, 2026-11-25)
 * superseded that: the design brief's warm paper #faf8f2 is Quiet
 * Dawn's correct background even though it sits close to Warm
 * Harvest's #faf6f0.
 *
 * The contract now:
 * 1. Each theme carries its exact brief background: Warm Harvest
 *    #faf6f0, Quiet Dawn #faf8f2.
 * 2. Quiet Dawn's text and muted text keep WCAG AA contrast on its
 *    background, and its white surface stays distinguishable
 *    from the background.
 * 3. The registered Tamagui light theme for Quiet Dawn carries the
 *    brief background value.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 */


export type BrandTheme = {
  semantic: { background: string; surface: string; text: string; textMuted: string };
};

export const { eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as {
    eciperayTheme: BrandTheme;
    memorizeTheme: BrandTheme;
    createTamaguiConfig: (theme: BrandTheme) => {
      themes: { light: { background: { val: string } } };
    };
  };

