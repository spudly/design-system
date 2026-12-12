/** Per-module test for mealDetailFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Member = { recipeId: string; href: string; title: string; subtitle: string; isUnavailable?: boolean };
type Ingredient = { id: string; name: string; subtitle: string };
const { mealDetailFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealDetailFixture.js"
)) as {
  mealDetailFixture: {
    title: string;
    notes: string;
    nutritionLabel: string;
    members: Member[];
    ingredients: Ingredient[];
  };
};

void test("mealDetailFixture pins the meal header and nutrition label", () => {
  assert.equal(mealDetailFixture.title, "Sunday Chicken Dinner");
  assert.equal(mealDetailFixture.notes, "The kids asked for the Tuscan chicken again.");
  assert.equal(mealDetailFixture.nutritionLabel, "1,240 cal \u00B7 82g protein");
});

void test("mealDetailFixture members run Tuscan, brownies, then the unavailable arroz", () => {
  assert.deepEqual(
    mealDetailFixture.members.map((m) => m.recipeId),
    ["tuscan-chicken", "fudgy-brownies", "arroz-con-pollo"],
  );
  assert.equal(mealDetailFixture.members[2]?.isUnavailable, true);
  assert.equal(mealDetailFixture.members[0]?.isUnavailable, undefined);
  for (const member of mealDetailFixture.members)
    assert.equal(member.href, `/recipes/${member.recipeId}`);
});

void test("mealDetailFixture direct ingredients are the olive oil and Parmesan rows", () => {
  assert.deepEqual(
    mealDetailFixture.ingredients.map((i) => [i.id, i.name]),
    [
      ["ing-olive-oil", "Olive oil"],
      ["ing-parmesan", "Parmesan"],
    ],
  );
});
