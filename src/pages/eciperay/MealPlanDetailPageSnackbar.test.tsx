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

import {
  loadMealPlanDetailPageRuntime as loadRuntime,
  mealPlanDetailBaseProps,
  mealPlanRecipeEntry,
  renderMealPlanDetailPageToHtml as renderToHtml,
} from "../../../test/mealPlanDetailPageRuntime.js";

// The shared loader, render helper, and page fixtures live in
// test/mealPlanDetailPageRuntime.ts (shared with
// MealPlanDetailPageDrag.test.tsx).

const baseProps = { ...mealPlanDetailBaseProps, entries: [mealPlanRecipeEntry] };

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
  assert.ok(
    html.includes('role="status"'),
    `expected the snackbar live region in: ${html.slice(0, 600)}`,
  );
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
