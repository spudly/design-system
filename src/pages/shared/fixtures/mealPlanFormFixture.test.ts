/** Per-module test for mealPlanFormFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Entry = { key: string; kind: string; title: string; recipeId?: string; servings?: number };
const { mealPlanFormFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealPlanFormFixture.js"
)) as {
  mealPlanFormFixture: {
    title: string;
    startsOn: string;
    endsOn: string;
    entryOptions: Entry[];
    searchText: string;
    selectedEntries: Entry[];
    quantityByKey: Record<string, number>;
    servingsByRecipeId: Record<string, number>;
    servingsToEatByRecipeId: Record<string, number>;
    dayByKey: Record<string, string>;
  };
};

void test("mealPlanFormFixture spans the October 19-25 week with four entry options", () => {
  assert.equal(mealPlanFormFixture.title, "Week of October 19");
  assert.equal(mealPlanFormFixture.startsOn, "2026-10-19");
  assert.equal(mealPlanFormFixture.endsOn, "2026-10-25");
  assert.deepEqual(
    mealPlanFormFixture.entryOptions.map((e) => [e.key, e.kind]),
    [
      ["meal:sunday-dinner", "meal"],
      ["meal:taco-night", "meal"],
      ["recipe:tuscan-chicken", "recipe"],
      ["recipe:stuffed-peppers", "recipe"],
    ],
  );
  assert.equal(mealPlanFormFixture.searchText, "taco");
});

void test("mealPlanFormFixture selections exclude the taco meal the search surfaces", () => {
  assert.deepEqual(
    mealPlanFormFixture.selectedEntries.map((e) => e.key),
    ["meal:sunday-dinner", "recipe:tuscan-chicken", "recipe:stuffed-peppers"],
  );
  assert.deepEqual(mealPlanFormFixture.quantityByKey, {
    "meal:sunday-dinner": 1,
    "recipe:tuscan-chicken": 2,
    "recipe:stuffed-peppers": 1,
  });
});

void test("mealPlanFormFixture day map leaves the stuffed peppers unset (#673)", () => {
  assert.deepEqual(mealPlanFormFixture.dayByKey, {
    "meal:sunday-dinner": "2026-10-19",
    "recipe:tuscan-chicken": "2026-10-20",
  });
  assert.deepEqual(mealPlanFormFixture.servingsToEatByRecipeId, {
    "tuscan-chicken": 6,
    "stuffed-peppers": 3,
  });
});
