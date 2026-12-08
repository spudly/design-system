/** Shared harness for the per-module tests split from masteryAccent.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadInternalDist } from "./internalDist.js";

/**
 * Contract test for the mastery accent wiring (#850).
 *
 * The design brief reserves the Memorize theme's muted gold
 * #b45309 for progress/mastery states. The gold lives in the
 * semantic `accent` role; the mastery surfaces consume that
 * role — the Badge `mastery` tone's fill and the Button
 * `accent` variant's fill both resolve through the registered
 * Tamagui theme's accent value — so this test pins the role's
 * values and their contrast, entirely through imports of the
 * built output (no source reads):
 *
 * 1. Each brand theme's semantic accent is its brief value:
 *    Memorize gold #b45309, Eciperay sage #5f6f52 — the same
 *    role, per-theme values, so Eciperay's mastery surfaces
 *    follow its own accent consistently.
 * 2. The registered Tamagui light theme for Memorize carries
 *    the gold as its accent (what `$accent` resolves to for
 *    the Badge mastery tone and the Button accent variant).
 * 3. The mastery label ink (white, per Badge/Button) keeps
 *    WCAG AA text contrast (≥4.5:1) on each theme's accent,
 *    and the accent itself keeps ≥3:1 non-text contrast
 *    against the theme background.
 *
 * Run against the built output: `npm run build` first (the
 * `test` script does both).
 */


export type BrandTheme = { semantic: { accent: string; background: string } };
export type TamaguiConfigShape = { themes: { light: { accent: { val: string } } } };

export const { eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as {
    eciperayTheme: BrandTheme;
    memorizeTheme: BrandTheme;
    createTamaguiConfig: (theme: BrandTheme) => TamaguiConfigShape;
  };

