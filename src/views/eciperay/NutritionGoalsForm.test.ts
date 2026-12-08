/** Per-module tests split from RemainingViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as remainingViewsVoice from "../../../test/remainingViewsVoiceShared.js";

void test("NutritionGoalsForm renders its copy from the voice object", async () => {
  const { loadRuntime, noop } = remainingViewsVoice;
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
