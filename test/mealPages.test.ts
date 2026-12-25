/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract tests for the B3b meals / meal-planning / shopping
 * pages (design-system #125): MealCookingModePage — the split
 * view half of Eciperay's meals cluster views (B2 audit: page
 * views to the DS; queries, mutations, navigation, and
 * form/check-off/step state stay app-side). The cluster's other
 * B3b pages (MealFormPage, MealPlanFormPage, MealsHubPage) were
 * removed to their host in #1226/#1228/#1229 once their live
 * copies landed in @eciperay/client, and their contract tests
 * were removed with them; ShoppingListPage followed in #1284,
 * and its contract test and fixture were removed with it.
 *
 * Converted from source scans to runtime checks in #981: the
 * pages are called against the built output and the element
 * trees they return are inspected — the props they hand to
 * the DS controls they compose ARE the controlled-view
 * contract, and the closures in those props are invoked to
 * observe what they report. The contracts pinned here:
 * 1. The page is exported from its per-component page subpath
 *    and its own built module.
 * 2. MealCookingModePage's progression is controlled
 *    (`stepIndex` in; prev/next/done out through the shared
 *    StepNavControls), its bounds follow the DS PrevNextNav
 *    convention (back omitted on the first step), and its
 *    header numbers steps by their combined position, not
 *    the per-recipe stepNumber (eciperay#324).
 *
 * Deleted in the conversion (not runtime-observable):
 * - The "no own state / no app or react-native imports / no
 *   fetching" source scans: state ownership and import shape
 *   are enforced by the TypeScript build and the repo's lint
 *   rules; the controlled contract they protected is pinned
 *   by the element-tree assertions above.
 * - The stories-coverage scan: story coverage is not
 *   runtime-observable; parity is covered by
 *   Chromatic/Storybook. The fixture-data pins that rode
 *   with it (the cooking fixture's restarting stepNumber
 *   sequence) are pinned below against the built fixtures
 *   module instead.
 * - MealCookingModePage's no-lineHeight pin: pinned at the
 *   token / font-config level by
 *   test/glyphLineHeight.test.ts.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "./internalDist.js";
import { findAllByType } from "./elementTree.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type TestElement = { type: unknown; props: Record<string, unknown> };
type PageFn = (props: Record<string, unknown>) => TestElement;

type Runtime = {
  dist: Record<string, unknown>;
  fixtures: Record<string, Record<string, unknown>>;
  pages: Record<string, PageFn>;
  StepNavControls: PageFn;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const dist: Record<string, unknown> = await loadInternalDist();
    const fixtures: Record<string, Record<string, unknown>> = {};
    for (const fixtureName of ["mealCookingFixture"]) {
      const fixtureModule = (await import(
        `../dist/pages/shared/fixtures/${fixtureName}.js`
      )) as Record<string, Record<string, unknown>>;
      fixtures[fixtureName] = fixtureModule[fixtureName];
    }
    const pages: Record<string, PageFn> = {};
    for (const name of ["MealCookingModePage"]) {
      const module = (await import(`../dist/pages/eciperay/${name}.js`)) as Record<string, unknown>;
      pages[name] = module[name] as PageFn;
    }
    const stepNav = (await import("../dist/pages/shared/StepNavControls.js")) as Record<
      string,
      unknown
    >;
    return {
      dist,
      fixtures,
      pages,
      StepNavControls: stepNav.StepNavControls as PageFn,
    };
  })();
  return runtimePromise;
}

const noop = () => {
  /* noop */
};

await test("MealCookingModePage is exported from its per-component page subpath and its module", async () => {
  const { pages } = await loadRuntime();
  const subpaths = readFileSync(join(root, "package.json"), "utf8");
  for (const name of ["MealCookingModePage"]) {
    assert.equal(typeof pages[name], "function", `${name} must be exported from its built module`);
    assert.ok(
      subpaths.includes(`"./pages/eciperay/${name}"`),
      `${name} must ship on its per-component page subpath`,
    );
  }
});

await test("MealCookingModePage progression is controlled and bounded by the PrevNextNav convention", async () => {
  const { dist, fixtures, pages, StepNavControls } = await loadRuntime();
  const fixture = fixtures.mealCookingFixture;
  const tree = pages.MealCookingModePage({
    mealTitle: fixture.mealTitle,
    steps: fixture.steps,
    stepIndex: 3,
    onPrev: noop,
    onNext: noop,
    onDone: noop,
  });
  const navs = findAllByType(tree, StepNavControls);
  assert.equal(navs.length, 1, "the page renders the shared StepNavControls");
  assert.equal(navs[0].props.count, 4, "progress reports the combined step count");
  assert.equal(navs[0].props.activeIndex, 3, "progress reports the combined stepIndex");
  assert.equal(navs[0].props.onPrev, noop, "prev crosses as an intent");
  assert.equal(navs[0].props.onNext, noop, "next crosses as an intent");

  const first = StepNavControls({ count: 4, activeIndex: 0, onPrev: noop, onNext: noop });
  const firstNav = findAllByType(first, dist.PrevNextNav)[0];
  assert.ok(firstNav, "the nav renders");
  assert.equal(firstNav.props.onBack, undefined, "the back button is omitted on the first step");
  const dots = findAllByType(first, dist.StepDots)[0];
  assert.equal(dots.props.count, 4, "progress renders through the DS StepDots");
  assert.equal(dots.props.activeIndex, 0);
  const middle = StepNavControls({ count: 4, activeIndex: 2, onPrev: noop, onNext: noop });
  assert.equal(
    findAllByType(middle, dist.PrevNextNav)[0].props.onBack,
    noop,
    "the back button reports prev from the second step on",
  );
});

await test("MealCookingModePage header numbers steps by their combined position, not the per-recipe stepNumber (eciperay#324)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealCookingFixture;
  const steps = fixture.steps as { stepNumber: number }[];
  assert.deepEqual(
    steps.slice(0, 4).map((step) => step.stepNumber),
    [1, 2, 3, 1],
    "the cooking fixture keeps a combined sequence whose per-recipe stepNumber restarts",
  );
  const tree = pages.MealCookingModePage({
    mealTitle: fixture.mealTitle,
    steps: fixture.steps,
    stepIndex: 3,
    onPrev: noop,
    onNext: noop,
    onDone: noop,
  });
  const stepOverlay = findAllByType(tree, dist.StepOverlay);
  assert.equal(stepOverlay.length, 1, "the step overlay renders");
  assert.equal(
    stepOverlay[0].props.stepLabel,
    "Step 4 of 4 · Fudgy Brownies",
    "the step header reads the combined position: stepIndex + 1 of steps.length",
  );
});
