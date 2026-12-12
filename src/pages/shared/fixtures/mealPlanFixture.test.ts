/** Per-module test for mealPlanFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Day = { day: string; dateLabel: string; dish: string; meta: string };
const { mealPlanFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/mealPlanFixture.js"
)) as { mealPlanFixture: { weekLabel: string; days: Day[] } };

void test("mealPlanFixture is the fixed week of October 19, 2026", () => {
  assert.equal(mealPlanFixture.weekLabel, "Week of Monday, October 19, 2026");
  assert.equal(mealPlanFixture.days.length, 7);
});

void test("mealPlanFixture days run Monday through Sunday with consecutive date labels", () => {
  assert.deepEqual(
    mealPlanFixture.days.map((d) => d.day),
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  );
  assert.deepEqual(
    mealPlanFixture.days.map((d) => d.dateLabel),
    ["Oct 19", "Oct 20", "Oct 21", "Oct 22", "Oct 23", "Oct 24", "Oct 25"],
  );
  assert.deepEqual(mealPlanFixture.days[6], {
    day: "Sunday",
    dateLabel: "Oct 25",
    dish: "Leftovers",
    meta: "No cooking",
  });
});
