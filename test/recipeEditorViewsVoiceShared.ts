/** Shared harness for the per-module tests split from RecipeEditorViewsVoice.test.ts (#1103). */
import "./registerSvgStub.js";
import type { ReactNode } from "react";

import { loadVoiceDistRuntime, type VoiceDistRuntime,  } from "./ssrRuntime.js";

/**
 * Voice-slot pins for the recipe-editor views (#539 tranche 2a):
 * RecipeImageView's label / empty-message defaults and its own
 * chrome, the ingredient and instruction lists' label /
 * empty-message / add defaults and add-action names, and the
 * rows' position-built accessible names come from the
 * app-supplied voice object — the DS ships no default strings.
 * ScaledIngredientsView is pinned as the exception: its heading
 * and lines are caller-composed, so it reads no voice slots.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: each view is SSR-rendered under the fixture
 * voice and the rendered output is asserted to carry the
 * fixture's slot strings (formatter slots are asserted through
 * the accessible names they build for a row at a known
 * position). The pseudo-locale formatter check runs against
 * the built fixture voices at runtime. ScaledIngredientsView
 * is rendered with NO provider: a view that read voice slots
 * would throw the fail-fast error, so a successful render
 * carrying only caller copy is the runtime form of the
 * exception.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */



export type TestComponent = (props: Record<string, unknown>) => ReactNode;

export type StringVoiceSection = Record<string, string>;

export type IngredientRowVoice = {
  quantityPlaceholder: string;
  unitPlaceholder: string;
  namePlaceholder: string;
  removeLabel: string;
  quantityLabel: (position: number) => string;
  unitLabel: (position: number) => string;
  nameLabel: (position: number) => string;
  removeIngredientLabel: (position: number) => string;
};

export type InstructionRowVoice = {
  removeLabel: string;
  stepLabel: (position: number) => string;
  removeStepLabel: (position: number) => string;
};

export type FixtureVoice = {
  recipeImageView: StringVoiceSection;
  recipeIngredientListView: StringVoiceSection;
  recipeIngredientRowView: IngredientRowVoice;
  recipeInstructionListView: StringVoiceSection;
  recipeInstructionRowView: InstructionRowVoice;
};

export type TestRuntime = VoiceDistRuntime<{ RecipeImageView: TestComponent; RecipeIngredientListView: TestComponent; RecipeInstructionListView: TestComponent; ScaledIngredientsView: TestComponent }, FixtureVoice>;

export let runtimePromise: Promise<TestRuntime> | undefined;
export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= loadVoiceDistRuntime(["RecipeImageView", "RecipeIngredientListView", "RecipeInstructionListView", "ScaledIngredientsView"]);
  return runtimePromise;
}



export const noop = () => {
  /* noop */
};


export {renderFixtureVoiceSsr as render} from "./ssrRuntime.js";