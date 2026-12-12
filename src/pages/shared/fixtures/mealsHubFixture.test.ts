/** Per-module test for mealsHubFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Row = { id: string; href: string; title: string; subtitle: string };
const { mealsHubFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealsHubFixture.js"
)) as { mealsHubFixture: { meals: Row[]; plans: Row[] } };

void test("mealsHubFixture carries three meals with root-relative hrefs", () => {
  assert.deepEqual(
    mealsHubFixture.meals.map((m) => [m.id, m.title]),
    [
      ["sunday-dinner", "Sunday Chicken Dinner"],
      ["taco-night", "Taco Night"],
      ["pizza-friday", "Pizza Friday"],
    ],
  );
  for (const meal of mealsHubFixture.meals) assert.equal(meal.href, `/meals/${meal.id}`);
  assert.equal(mealsHubFixture.meals[0]?.subtitle, "2 recipes \u00B7 1,240 cal");
});

void test("mealsHubFixture carries the two October plan weeks", () => {
  assert.deepEqual(
    mealsHubFixture.plans.map((p) => [p.id, p.href]),
    [
      ["week-of-oct-19", "/meal-plans/week-of-oct-19"],
      ["week-of-oct-26", "/meal-plans/week-of-oct-26"],
    ],
  );
  assert.equal(mealsHubFixture.plans[0]?.subtitle, "7 entries \u00B7 2026-10-19 \u2013 2026-10-25");
});
