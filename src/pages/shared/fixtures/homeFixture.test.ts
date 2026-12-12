/** Per-module test for homeFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Recipe = { id: string; href: string; title: string; subtitle: string; rating?: number };
type Home = {
  title: string;
  subtitle: string;
  browseLabel: string;
  addLabel: string;
  sharedWithMeLabel: string;
  recipesTitle: string;
  emptyMessage: string;
  recipes: Recipe[];
};
const { homeFixture } = (await import("../../../../dist/pages/shared/fixtures/homeFixture.js")) as {
  homeFixture: Home;
};

void test("homeFixture pins the home page copy", () => {
  assert.equal(homeFixture.title, "Eciperay");
  assert.equal(homeFixture.subtitle, "Your recipes, organized and ready to cook.");
  assert.deepEqual(
    [homeFixture.browseLabel, homeFixture.addLabel, homeFixture.sharedWithMeLabel],
    ["Browse recipes", "Add a recipe", "Shared with me"],
  );
  assert.equal(homeFixture.emptyMessage, "No recipes yet. Add your first recipe to get started.");
});

void test("homeFixture recipes are the Tuscan chicken and brownies rows", () => {
  assert.deepEqual(
    homeFixture.recipes.map((r) => [r.id, r.href, r.title]),
    [
      ["tuscan-chicken", "/recipes/tuscan-chicken", "Tuscan Chicken"],
      ["fudgy-brownies", "/recipes/fudgy-brownies", "Fudgy Brownies"],
    ],
  );
  assert.equal(homeFixture.recipes[0]?.rating, 4, "only the first row carries a rating");
  assert.equal(homeFixture.recipes[1]?.rating, undefined);
});
