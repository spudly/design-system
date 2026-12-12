/** Per-module test for recipeFormFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type TagOption = { value: string; label: string };
const { recipeFormFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/recipeFormFixture.js"
)) as {
  recipeFormFixture: {
    title: string;
    description: string;
    servings: string;
    prepTimeMin: string;
    cookTimeMin: string;
    sourceUrl: string;
    tagOptions: TagOption[];
    tagIds: string[];
  };
};

void test("recipeFormFixture mirrors the recipe detail fixture's dish", () => {
  assert.equal(recipeFormFixture.title, "Creamy Tuscan Garlic Chicken");
  assert.equal(recipeFormFixture.servings, "4");
  assert.equal(recipeFormFixture.prepTimeMin, "15");
  assert.equal(recipeFormFixture.cookTimeMin, "25");
  assert.equal(recipeFormFixture.sourceUrl, "example.com/recipes/tuscan-garlic-chicken");
  assert.ok(!recipeFormFixture.sourceUrl.includes("://"), "fixture source URL carries no scheme");
});

void test("recipeFormFixture tag selection is a subset of its options", () => {
  assert.deepEqual(
    recipeFormFixture.tagOptions.map((o) => o.value),
    ["dinner", "chicken", "one-pan", "weeknight"],
  );
  assert.deepEqual(recipeFormFixture.tagIds, ["dinner", "chicken", "one-pan"]);
  const values = new Set(recipeFormFixture.tagOptions.map((o) => o.value));
  for (const id of recipeFormFixture.tagIds) assert.ok(values.has(id));
});
