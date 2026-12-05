/* eslint-disable test-colocation/exact-base-name -- multi-view voice test: it pins the voice slots of the remaining recipe and form views in this directory together, so no single sibling view module is its subject; colocated in src/views with the views it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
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
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice, loadVoiceDistRuntime, type VoiceDistRuntime } from "../../test/ssrRuntime.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type FixtureVoice = Record<string, Record<string, string>>;

type Runtime = VoiceDistRuntime<{ RecipeCommentsView: TestComponent; RecipeSharingView: TestComponent; NutritionGoalsForm: TestComponent; RatingForm: TestComponent }, FixtureVoice>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadVoiceDistRuntime(["RecipeCommentsView", "RecipeSharingView", "NutritionGoalsForm", "RatingForm"]);
  return runtimePromise;
}

const noop = () => {
  /* noop */
};

void test("RecipeCommentsView renders its defaults from the voice object", async () => {
  const { h, RecipeCommentsView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeCommentsView;
  const base = { comments: [], draft: "", onDraftChange: noop, onPost: noop };
  const html = await renderWithVoice(h(RecipeCommentsView, base));
  for (const slot of [
    "title",
    "emptyMessage",
    "composerLabel",
    "composerPlaceholder",
    "postLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});

void test("RecipeSharingView renders its defaults from the voice object", async () => {
  const { h, RecipeSharingView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeSharingView;
  const base = {
    options: [{ value: "private", label: "Private" }],
    value: "private",
    onValueChange: noop,
    onSave: noop,
    consentChecked: false,
    onConsentCheckedChange: noop,
    consentDescription: "I agree to publish this recipe.",
    shareLinkUrl: "https://example.com/s/abc",
    onRotateShareLink: noop,
    onCopyShareLink: noop,
    permalinkUrl: "https://example.com/r/abc",
    onCopyPermalink: noop,
  };
  const html = await renderWithVoice(h(RecipeSharingView, base));
  for (const slot of [
    "title",
    "consentLabel",
    "saveLabel",
    "shareLinkLabel",
    "rotateShareLinkLabel",
    "copyShareLinkLabel",
    "permalinkLabel",
    "copyPermalinkLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(h(RecipeSharingView, { ...base, pending: true }));
  assert.ok(pending.includes(v.savePendingLabel), "the save pending label renders");
});

void test("NutritionGoalsForm renders its copy from the voice object", async () => {
  const { h, NutritionGoalsForm, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.nutritionGoalsForm;
  const goals = {
    caloriesMin: null,
    caloriesMax: null,
    proteinGMin: null,
    proteinGMax: null,
    carbsGMin: null,
    carbsGMax: null,
    fatGMin: null,
    fatGMax: null,
    satietyScoreMin: null,
    satietyScoreMax: null,
  };
  const html = await renderWithVoice(
    h(NutritionGoalsForm, { goals, onChange: noop, onSave: noop }),
  );
  for (const slot of [
    "title",
    "caloriesLabel",
    "proteinLabel",
    "netCarbsLabel",
    "fatLabel",
    "satietyScoreLabel",
    "optionalPlaceholder",
    "saveLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});

void test("RatingForm renders its defaults and save action from the voice object", async () => {
  const { h, RatingForm, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.ratingForm;
  const html = await renderWithVoice(
    h(RatingForm, { onSubmit: noop, onSkip: noop, isPending: false }),
  );
  for (const slot of ["title", "notesPlaceholder", "secondaryLabel", "saveLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});
