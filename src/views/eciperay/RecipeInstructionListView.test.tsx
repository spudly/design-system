/**
 * Contract + behavior tests for the sortable instruction list
 * views (#130, tranche T4): RecipeInstructionListView (the list
 * chrome) and RecipeInstructionRowView (the row), landing the
 * settled #124 row contract ({key, body}) under Stephen's
 * 2026-11-09 drag boundary — the DS owns the row views and the
 * list chrome, emitting field-change / add / remove intents;
 * hosts keep their drag containers and bind the handle; no
 * drag library enters the DS. Revised 2026-11-26 on #878:
 * the DS also owns the handle visual — the list renders the
 * DragHandleView grip by default, and #926 inverts the
 * slot: `renderDragHandle` receives that DS-rendered grip
 * as its third argument to wrap in the host's activator —
 * it no longer supplies its own visual.
 *
 * The contracts pinned here:
 * 1. The views are exported from the views barrel (the list
 *    view stays internal; the row view is also exported from
 *    the package root under the #671 exception); RecipeFormPage renders the list from the
 *    `instructions` data prop — its former render slot was
 *    removed in #683, so the data prop is the only path.
 * 2. The views are controlled and drag-free: no state of their
 *    own, no drag library, no app imports — values cross as
 *    view-models and every intent reports the row's key.
 * 3. Behavior (SSR): the label and add action render when the
 *    add intent is provided; steps render numbered by position
 *    with the host-bound handle node; the remove action renders
 *    only with its intent; an empty list renders its empty
 *    line instead of rows.
 *
 * Converted in #733 tranche 5: the barrel / root / page-
 * composition source scan was replaced by runtime checks on
 * the built modules (both views ship in the built surface;
 * the list view stays off the built package root while the
 * row view is on it under the #671 exception; page
 * composition is pinned by RecipeFormPage's own tests), and
 * the controlled / drag-free source scan was deleted — state
 * ownership and library imports are not observable from the
 * built output, while every rendered contract is pinned by
 * the SSR tests below.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  makeRenderList,
  registerDragHandleTests,
  registerEmptyAndIntentsTests,
  testListViewsShipInBuiltSurface,
} from "../../../test/listViewTests.js";


testListViewsShipInBuiltSurface("RecipeInstructionListView", "RecipeInstructionRowView");
const rows = [
  {
    key: "sear",
    body: "Season the chicken and sear until golden.",
  },
  {
    key: "simmer",
    body: "Pour in the cream and simmer gently.",
  },
];

const renderList = makeRenderList("RecipeInstructionListView");
const baseProps = {
  rows,
  onAdd: () => {
    /* noop */
  },
  onBodyChange: () => {
    /* noop */
  },
  onRemove: () => {
    /* noop */
  },
};
void test("populated list: label, add action, numbered step bodies, handles, and remove actions render", async () => {
  const { createElement: h } = await import("react");
  const html = await renderList({
    ...baseProps,
    renderDragHandle: () => h("span", null, "HANDLE"),
  });
  assert.ok(html.includes("Instructions"), "the section label renders");
  assert.ok(html.includes("+ Add"), "the add action renders");
  assert.ok(html.includes("Season the chicken and sear until golden."), "the first step renders");
  assert.ok(html.includes("Pour in the cream and simmer gently."), "the second step renders");
  assert.ok(html.includes("1."), "the first step number renders");
  assert.ok(html.includes("2."), "the second step number renders");
  assert.ok(html.includes("HANDLE"), "the host-bound drag handles render");
  assert.ok(html.includes("Remove step 1"), "the first remove action is named by position");
  assert.ok(html.includes("Step 2"), "the step fields are named by position");
});
registerDragHandleTests(renderList, baseProps, rows.length);
registerEmptyAndIntentsTests(renderList, baseProps, rows, {
  emptyLine: "No instructions yet",
  removeLabel: "Remove step",
  firstRowText: "Season the chicken",
});
