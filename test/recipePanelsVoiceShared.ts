/** Shared harness for the per-module tests split from RecipePanelsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadVoiceDistRuntime, type VoiceDistRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot contract for the recipe panels (#539 tranche 1e;
 * #733 tranche 4b).
 *
 * Converted from source scans to runtime checks: each panel
 * is SSR-rendered against the built output under a voice whose
 * tested slots carry sentinel strings, in the state that
 * renders each slot, and the rendered output is asserted to
 * carry the sentinels — so RecipeOverviewPanel's stat band
 * labels and RecipeIngredientsPanel's servings/scale labels,
 * stepper accessible names, missing-ingredients hint,
 * substitutions status and title provably come from the
 * app-supplied voice object, not from strings baked into the
 * panel (the DS ships no default strings). The stepper-name
 * pins are covered the same way: the decrease/increase
 * sentinels only reach the rendered output through the
 * stepper's accessible names. Nothing was deleted in this
 * conversion: a hard-coded literal would render instead of
 * the sentinel and fail the test.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, string>>;

export type Runtime = VoiceDistRuntime<{ RecipeOverviewPanel: TestComponent; RecipeIngredientsPanel: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["RecipeOverviewPanel", "RecipeIngredientsPanel"]);
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

export const ingredientsSentinels = {
  servingsLabel: "SENT servings label",
  scaleLabel: "SENT scale label",
  customScaleLabel: "SENT custom scale",
  customScaleAccessibilityLabel: "SENT custom scale name",
  decreaseServingsLabel: "SENT decrease servings",
  increaseServingsLabel: "SENT increase servings",
  missingIngredientsHint: "SENT missing hint",
  findingSubstitutionsLabel: "SENT finding substitutions",
  substitutionsTitle: "SENT substitutions title",
};

export const ingredientsView = {
  servings: 2,
  onServingsChange: noop,
  scaleValue: "1",
  onScaleChange: noop,
  ingredients: [{ id: "flour", label: "Flour", isMissing: true }],
  onIngredientPress: noop,
  substitutions: [{ ingredient: "Flour", suggestions: "Rice flour" }],
};

