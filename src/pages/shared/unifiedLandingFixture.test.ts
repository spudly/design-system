/**
 * Tests for the unified landing fixtures (#1032 tranche 9):
 * the shared fixture (#1002) is exactly the rail fixture plus
 * the combined features fixture (spread composition, values by
 * reference), and the guest / signed-in fixtures carry only
 * their own variant's lead — hero + auth CTAs for guests,
 * today's meal plan + recents for signed-in users, never both.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

type AnyRecord = Record<string, unknown>;

const landing = (await import("../../../dist/pages/shared/unifiedLandingFixture.js")) as {
  unifiedLandingSharedFixture: AnyRecord;
  unifiedLandingGuestFixture: AnyRecord;
  unifiedLandingSignedInFixture: AnyRecord;
};
const railModule = (await import("../../../dist/pages/shared/unifiedLandingRailFixture.js")) as {
  unifiedLandingRailFixture: AnyRecord;
};
const featuresModule =
  (await import("../../../dist/pages/shared/unifiedLandingFeaturesFixture.js")) as {
    unifiedLandingFeaturesFixture: AnyRecord;
  };

void test("the shared fixture is the rail and features fixtures composed, values by reference", () => {
  const shared = landing.unifiedLandingSharedFixture;
  assert.equal(shared.recipeRail, railModule.unifiedLandingRailFixture.recipeRail);
  assert.equal(shared.recipeRailTitle, railModule.unifiedLandingRailFixture.recipeRailTitle);
  assert.equal(shared.features, featuresModule.unifiedLandingFeaturesFixture.features);
  assert.equal(shared.featuresTitle, featuresModule.unifiedLandingFeaturesFixture.featuresTitle);
  assert.deepEqual(
    Object.keys(shared).sort(),
    [
      ...Object.keys(railModule.unifiedLandingRailFixture),
      ...Object.keys(featuresModule.unifiedLandingFeaturesFixture),
    ].sort(),
    "the shared fixture adds no keys of its own",
  );
});

void test("the guest fixture is the hero lead with sign-in and sign-up link CTAs", () => {
  const guest = landing.unifiedLandingGuestFixture;
  assert.equal(guest.variant, "guest");
  assert.ok((guest.heroTitle as string).length > 0, "the hero headline is present");
  assert.ok((guest.heroSubtitle as string).length > 0, "the hero subhead is present");
  assert.deepEqual(guest.signInCta, { label: "Sign in", href: "/signin" });
  assert.deepEqual(guest.signUpCta, { label: "Sign up free", href: "/signup" });
  for (const signedInKey of ["todaysMealPlan", "recentRecipes", "title"]) {
    assert.ok(!(signedInKey in guest), `the guest lead carries no ${signedInKey}`);
  }
});

void test("the signed-in fixture is the personalized lead: today's plan entries and recents", () => {
  const signedIn = landing.unifiedLandingSignedInFixture;
  assert.equal(signedIn.variant, "signed-in");
  assert.equal(signedIn.title, "Welcome back");
  assert.ok(!("heroTitle" in signedIn), "the signed-in lead renders no guest hero");
  assert.ok(!("signUpCta" in signedIn), "the signed-in lead renders no sign-up CTA");

  const plan = signedIn.todaysMealPlan as {
    planTitle: string;
    entries: { id: string; title: string; subtitle?: string; href: string }[];
  };
  assert.equal(signedIn.todaysMealPlanTitle, "Today's meal plan");
  assert.equal(plan.planTitle, "Weeknight plan");
  assert.equal(plan.entries.length, 2, "today shows its dinner and dessert entries");
  assert.equal(
    new Set(plan.entries.map((entry) => entry.id)).size,
    plan.entries.length,
    "plan entry ids are unique",
  );
  for (const entry of plan.entries) {
    assert.ok(
      entry.title.length > 0 && entry.href.startsWith("/recipes/"),
      "entries link to recipes",
    );
  }

  const recents = signedIn.recentRecipes as {
    id: string;
    href: string;
    title: string;
    subtitle?: string;
    rating?: number;
  }[];
  assert.equal(signedIn.recentTitle, "Recently viewed");
  assert.ok((signedIn.recentEmptyMessage as string).length > 0, "the empty-recents copy exists");
  assert.equal(recents.length, 1);
  assert.equal(recents[0].id, "tuscan-chicken");
  assert.equal(recents[0].rating, 4, "the recent recipe carries its display rating for RecipeRow");
  assert.equal(
    recents[0].href,
    "/recipes/tuscan-chicken",
    "the recent recipe's href is composed from its id",
  );
});
