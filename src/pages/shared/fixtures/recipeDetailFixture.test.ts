/** Per-module test for recipeDetailFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Ingredient = { label: string; metadata: string };
const { recipeDetailFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/recipeDetailFixture.js"
)) as {
  recipeDetailFixture: {
    title: string;
    meta: string;
    tags: string[];
    ingredients: Ingredient[];
    steps: string[];
  };
};

void test("recipeDetailFixture pins the Tuscan chicken header, meta, and tags", () => {
  assert.equal(recipeDetailFixture.title, "Creamy Tuscan Garlic Chicken");
  assert.equal(recipeDetailFixture.meta, "30 min \u00B7 4 servings \u00B7 Dinner");
  assert.deepEqual(recipeDetailFixture.tags, ["Dinner", "Chicken", "One pan"]);
});

void test("recipeDetailFixture carries six ingredients and four steps", () => {
  assert.deepEqual(
    recipeDetailFixture.ingredients.map((i) => i.label),
    ["Chicken breasts", "Garlic cloves", "Sun-dried tomatoes", "Heavy cream", "Baby spinach", "Parmesan cheese"],
  );
  assert.equal(recipeDetailFixture.ingredients[0]?.metadata, "1 1/2 lb, sliced");
  assert.equal(recipeDetailFixture.steps.length, 4);
  assert.ok(recipeDetailFixture.steps[0]?.startsWith("Season the chicken and sear"));
  assert.ok(recipeDetailFixture.steps[3]?.includes("Wilt the spinach"));
});
