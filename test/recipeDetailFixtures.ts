/**
 * Shared RecipeDetailPage test fixtures (#979 tranche 3).
 *
 * servingsScaleControls, RecipeOverviewPanel, and
 * RecipeDetailPage's own suite each carried copies of the
 * built-page loader and of the owner / guest "ready" props
 * literals (the Tuscan Chicken overview, the servings/scale
 * ingredients block, the empty instructions / history /
 * nutrition blocks, and the guest CTAs). The copies were a
 * jscpd clone family in the stories/tests scan, so the loader
 * and the props live here once (this file's name does not match
 * the test-file pattern, following test/pageRuntime.ts and
 * test/pageFixtures.ts); each test file keeps only its own
 * assertions and file-specific fixtures.
 */
import { loadPageRuntime } from "./pageRuntime.js";

const noop = (): void => {
  /* noop */
};

/** Load the shared runtime whose page is RecipeDetailPage. */
export function loadRecipeDetailPageRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const page = (await import("../dist/pages/eciperay/RecipeDetailPage.js")) as Record<
      string,
      unknown
    >;
    return { RecipeDetailPage: page.RecipeDetailPage };
  });
}

/** The servings/scale ingredients block both page forms share. */
const recipeDetailIngredients = {
  servings: 4,
  onServingsChange: noop,
  scaleValue: "1",
  onScaleChange: noop,
  ingredients: [],
};

/** The owner form's "ready" props; `extra` overrides top-level keys. */
export function recipeDetailOwnerProps(
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    state: "ready",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      cookingHref: "/recipes/1/cook",
      tags: [],
    },
    ingredients: recipeDetailIngredients,
    instructions: { instructions: [] },
    history: { cookLogs: [] },
    nutrition: { state: "unavailable", onEstimatePress: noop },
    ...extra,
  };
}

/** The guest (signed-out) form's "ready" props; `extra` overrides top-level keys. */
export function recipeDetailGuestProps(
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    state: "ready",
    viewer: "signedOut",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      tags: [],
    },
    ctas: { variant: "signedOut" },
    onSignUpPress: noop,
    onClonePress: noop,
    onGetAppPress: noop,
    ingredients: recipeDetailIngredients,
    instructions: { instructions: [] },
    ...extra,
  };
}
