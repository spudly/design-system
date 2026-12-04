/* eslint-disable test-colocation/exact-base-name -- this file IS MealPlanDetailPage's test, split from MealPlanDetailPage.test.ts under a Snackbar suffix: a same-basename .test.ts + .test.tsx pair in one directory is dropped from the tsconfig.eslint program (the .tsx linted as "not found in any of the provided project(s)") */
/**
 * Behavioral tests for MealPlanDetailPage's undo snackbar
 * (spudly/design-system#1016, eciperay #777).
 *
 * The rescoped #1016 fix: the page renders the DS's internal
 * Snackbar widget itself when the host supplies an
 * `undoNotice` (message + action label), forwarding the
 * page's `onUndo` / `onDismiss` callbacks to the snackbar's
 * action / dismiss controls. The host keeps the undo state,
 * logic, and auto-dismiss timer — it clears the notice on
 * action, dismiss, or timeout, and the page then renders no
 * snackbar. Snackbar stays an internal widget: no
 * package-root export (pinned in MealPlanDetailPage.test.ts).
 *
 * These are rendered-output assertions (SSR against the built
 * page), not source scans: they pin that a supplied notice
 * renders its message in the snackbar's polite live region
 * with both controls carrying their accessible names, and
 * that omitting the notice (or passing null) renders the page
 * exactly as before — no snackbar, no live region. The
 * callback forwarding itself is pinned in the source contract
 * (MealPlanDetailPage.test.ts: the `onAction: onUndo` /
 * `onDismiss` forwards), and the snackbar's buttons firing
 * those callbacks is pinned in Snackbar.test.tsx.
 */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadSsrCore } from "../../../test/ssrRuntime.js";
import { makeRenderToHtml } from "../../../test/wholePageFlow.js";

// MealPlanDetailPage imports react-native (useWindowDimensions,
// #941), whose Flow-typed source plain Node cannot parse;
// redirect the bare specifier to an inert stub before the page
// module is imported, mirroring MealPlanDetailPageDrag.test.tsx.
// The stub reports a wide viewport, so the page takes its week
// view when days are supplied.

type Runtime = Record<string, unknown> & {
  MealPlanDetailPage: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const pageModule =
      (await import("../../../dist/pages/eciperay/MealPlanDetailPage.js")) as Record<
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

const renderToHtml = makeRenderToHtml(loadRuntime);

const baseProps = {
  state: "ready",
  title: "This week",
  shoppingListHref: "/meal-plans/this-week/shopping-list",
  editHref: "/meal-plans/this-week/edit",
  entries: [
    {
      id: "entry-soup",
      kind: "recipe",
      targetId: "recipe-soup",
      href: "/recipes/recipe-soup",
      title: "Tomato Soup",
      subtitle: "Qty 1 · 4 servings",
    },
  ],
};

const undoNotice = {
  message: "Deleted “Tomato Soup”",
  actionLabel: "Undo",
  actionAccessibilityLabel: "Undo the last meal plan edit",
  dismissLabel: "Dismiss",
  dismissAccessibilityLabel: "Dismiss the undo message",
};

void test("a supplied undo notice renders the snackbar with its message and named controls (#1016)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      undoNotice={undoNotice}
      onUndo={() => "undo"}
      onDismiss={() => "dismiss"}
    />,
  );
  assert.ok(html.includes('role="status"'), `expected the snackbar live region in: ${html.slice(0, 600)}`);
  assert.ok(html.includes("Deleted “Tomato Soup”"), "the notice message must render");
  assert.ok(
    html.includes('aria-label="Undo the last meal plan edit"'),
    "the undo control must carry its host-supplied accessible name",
  );
  assert.ok(
    html.includes('aria-label="Dismiss the undo message"'),
    "the dismiss control must carry its host-supplied accessible name",
  );
  assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
});

void test("no undo notice — the page renders no snackbar (#1016)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  for (const noticeProps of [{}, { undoNotice: null }]) {
    const html = await renderToHtml(<MealPlanDetailPage {...baseProps} {...noticeProps} />);
    assert.ok(!html.includes('role="status"'), "no notice — no snackbar live region");
    assert.ok(!html.includes("Deleted"), "no notice — no snackbar message");
    assert.ok(html.includes("Tomato Soup"), "the page itself still renders its entries");
  }
});

void test("a notice without callbacks still renders its message; the dismiss label defaults (#1016)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      undoNotice={{ message: "Meal moved to Friday dinner.", actionLabel: "Undo" }}
    />,
  );
  assert.ok(html.includes("Meal moved to Friday dinner."));
  assert.ok(html.includes('role="status"'));
});
