/** Per-module test for mealFormFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Option = { id: string; label: string; servings: number };
type Ingredient = { id: string; name: string; quantity: string; unit: string; servings: string; servingsToEat: string };
const { mealFormFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealFormFixture.js"
)) as {
  mealFormFixture: {
    title: string;
    recipeOptions: Option[];
    searchText: string;
    selectedRecipes: Option[];
    servingsByRecipeId: Record<string, number>;
    servingsToEatByRecipeId: Record<string, number>;
    ingredients: Ingredient[];
  };
};

void test("mealFormFixture library carries four recipe options and the peppers search", () => {
  assert.equal(mealFormFixture.title, "Sunday Chicken Dinner");
  assert.equal(mealFormFixture.searchText, "peppers");
  assert.deepEqual(
    mealFormFixture.recipeOptions.map((o) => o.id),
    ["tuscan-chicken", "stuffed-peppers", "arroz-con-pollo", "fudgy-brownies"],
  );
});

void test("mealFormFixture selections are a subset of the library with pinned servings maps", () => {
  const optionIds = new Set(mealFormFixture.recipeOptions.map((o) => o.id));
  for (const selected of mealFormFixture.selectedRecipes) assert.ok(optionIds.has(selected.id));
  assert.deepEqual(mealFormFixture.servingsByRecipeId, {
    "tuscan-chicken": 6,
    "fudgy-brownies": 12,
  });
  assert.deepEqual(mealFormFixture.servingsToEatByRecipeId, {
    "tuscan-chicken": 6,
    "fudgy-brownies": 4,
  });
});

void test("mealFormFixture ingredients pin the set and blank servings-to-eat cases (#659)", () => {
  assert.deepEqual(
    mealFormFixture.ingredients.map((i) => [i.id, i.servingsToEat]),
    [
      ["ing-olive-oil", "6"],
      ["ing-parmesan", ""],
    ],
  );
});
