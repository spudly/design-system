/** Per-module test for nutritionGoalsFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Goals = Record<string, number | null>;
const { nutritionGoalsFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/nutritionGoalsFixture.js"
)) as { nutritionGoalsFixture: Goals };

void test("nutritionGoalsFixture pins the calorie and protein ranges", () => {
  assert.equal(nutritionGoalsFixture.caloriesMin, 1900);
  assert.equal(nutritionGoalsFixture.caloriesMax, 2100);
  assert.equal(nutritionGoalsFixture.proteinGMin, 130);
  assert.equal(nutritionGoalsFixture.proteinGMax, 150);
});

void test("nutritionGoalsFixture ranges are ordered and satiety is unset", () => {
  for (const stem of ["calories", "proteinG", "carbsG", "fatG"]) {
    const min = nutritionGoalsFixture[`${stem}Min`];
    const max = nutritionGoalsFixture[`${stem}Max`];
    assert.ok(typeof min === "number" && typeof max === "number" && min < max, `${stem} range drifted`);
  }
  assert.equal(nutritionGoalsFixture.satietyScoreMin, null);
  assert.equal(nutritionGoalsFixture.satietyScoreMax, null);
  assert.equal(Object.keys(nutritionGoalsFixture).length, 10);
});
