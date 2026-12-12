/** Per-module test for mealCookingFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Step = { stepNumber: number; recipeTitle: string; body: string };
const { mealCookingFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealCookingFixture.js"
)) as { mealCookingFixture: { mealTitle: string; steps: Step[] } };

void test("mealCookingFixture is the Sunday Chicken Dinner cooking plan", () => {
  assert.equal(mealCookingFixture.mealTitle, "Sunday Chicken Dinner");
  assert.equal(mealCookingFixture.steps.length, 4);
});

void test("mealCookingFixture steps number per recipe: three Tuscan steps then the brownies restart", () => {
  assert.deepEqual(
    mealCookingFixture.steps.map((s) => [s.recipeTitle, s.stepNumber]),
    [
      ["Creamy Tuscan Garlic Chicken", 1],
      ["Creamy Tuscan Garlic Chicken", 2],
      ["Creamy Tuscan Garlic Chicken", 3],
      ["Fudgy Brownies", 1],
    ],
  );
  assert.ok(mealCookingFixture.steps[0]?.body.startsWith("Season the chicken"));
  for (const step of mealCookingFixture.steps) assert.ok(step.body.length > 20);
});
