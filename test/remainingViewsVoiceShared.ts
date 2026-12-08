/** Shared harness for the per-module tests split from RemainingViewsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import { loadVoiceDistRuntime, type VoiceDistRuntime } from "./ssrRuntime.js";

/**
 * Voice-slot pins for the remaining recipe and form views
 * (#539 tranche 2d): RecipeCommentsView's and
 * RecipeSharingView's prop defaults, NutritionGoalsForm's
 * section title, field labels, placeholder, and save action,
 * and RatingForm's prop defaults plus its save action come
 * from the app-supplied voice object — the DS ships no
 * default strings. Caller-passed props still win over the
 * voice defaults.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: each view is SSR-rendered under the fixture
 * voice with no label props supplied, and the rendered output
 * is asserted to carry the fixture's slot strings. Slots that
 * only render in a particular state (a pending save, a share
 * link present, the comment composer) are asserted in that
 * state.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */


export type TestComponent = import("react").ComponentType<Record<string, unknown>>;

export type FixtureVoice = Record<string, Record<string, string>>;

export type Runtime = VoiceDistRuntime<{ RecipeCommentsView: TestComponent; RecipeSharingView: TestComponent; NutritionGoalsForm: TestComponent; RatingForm: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["RecipeCommentsView", "RecipeSharingView", "NutritionGoalsForm", "RatingForm"]);
  return runtimePromise;
}

export const noop = () => {
  /* noop */
};

