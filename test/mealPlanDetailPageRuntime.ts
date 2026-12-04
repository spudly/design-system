/**
 * Shared MealPlanDetailPage behavior-test scaffolding.
 *
 * MealPlanDetailPageDrag.test.tsx and
 * MealPlanDetailPageSnackbar.test.tsx each carried a copy of
 * this loader and of the page's entry / base-props fixtures:
 * the lazy SSR runtime that loads the built page module, the
 * `renderToHtml` binding, and the meal / recipe entries both
 * suites render. The copies were a jscpd clone family in the
 * stories/tests scan, so the scaffolding lives here once (this
 * file's name does not match the test-file pattern, following
 * test/pageRuntime.ts and test/pageFixtures.ts); each test
 * file keeps only its own assertions and its file-specific
 * fixtures.
 */
import { loadSsrCore } from "./ssrRuntime.js";
import { makeRenderToHtml } from "./wholePageFlow.js";

// MealPlanDetailPage imports react-native (useWindowDimensions,
// #941), whose Flow-typed source plain Node cannot parse;
// the calling test files register the wide-viewport stub
// (test/registerReactNativeWideStub) before this loader runs.
// The stub reports a wide viewport, so the page takes its week
// view when days are supplied.

// Runtime imports are lazy (inside the loader) so the files'
// tests still run and report when the build output is missing
// or broken, instead of failing at import time.
type Runtime = Record<string, unknown> & {
  MealPlanDetailPage: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;

/** Load the shared MealPlanDetailPage SSR runtime. */
export function loadMealPlanDetailPageRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    // The pages barrel is not Node-importable (some pages import
    // react-native), so the page under test loads from its own
    // module.
    const pageModule = (await import("../dist/pages/eciperay/MealPlanDetailPage.js")) as Record<
      string,
      unknown
    >;
    return {
      React,
      renderToString,
      TamaguiProvider,
      createTamaguiConfig: dist.createTamaguiConfig,
      baseTheme: dist.baseTheme,
      MealPlanDetailPage: pageModule.MealPlanDetailPage,
    } as Runtime;
  })();
  return runtimePromise;
}

/** Render a MealPlanDetailPage element to SSR HTML. */
export const renderMealPlanDetailPageToHtml = makeRenderToHtml(loadMealPlanDetailPageRuntime);

export type MealPlanEntryFixture = Record<string, unknown> & { id: string; title: string };
export type MealPlanMemberFixture = Record<string, unknown> & { id: string; title: string };

export const mealPlanMealEntry: MealPlanEntryFixture = {
  id: "entry-dinner",
  kind: "meal",
  targetId: "meal-dinner",
  href: "/meals/meal-dinner",
  title: "Sunday Dinner",
  subtitle: "Qty 1 · 2 recipes",
  members: [
    {
      id: "recipe:recipe-roast",
      targetId: "recipe-roast",
      href: "/recipes/recipe-roast",
      title: "Herb Roast Chicken",
    },
    {
      id: "recipe:recipe-salad",
      targetId: "recipe-salad",
      href: "/recipes/recipe-salad",
      title: "Garden Salad",
    },
  ] as MealPlanMemberFixture[],
};

export const mealPlanRecipeEntry: MealPlanEntryFixture = {
  id: "entry-soup",
  kind: "recipe",
  targetId: "recipe-soup",
  href: "/recipes/recipe-soup",
  title: "Tomato Soup",
  subtitle: "Qty 1 · 4 servings",
};

export const mealPlanDetailBaseProps = {
  state: "ready",
  title: "This week",
  shoppingListHref: "/meal-plans/this-week/shopping-list",
  editHref: "/meal-plans/this-week/edit",
  entries: [mealPlanMealEntry, mealPlanRecipeEntry],
};

export const mealPlanDetailDayFixture = {
  id: "day-monday",
  label: "Monday",
  dateLabel: "2026-10-19",
  entries: [mealPlanMealEntry, mealPlanRecipeEntry],
  dailyTotals: [{ label: "Calories", valueLabel: "1,850 cal" }],
};
