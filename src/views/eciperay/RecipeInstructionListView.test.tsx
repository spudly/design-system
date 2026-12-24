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
 * 1. The views are exported from its per-component view subpath (both stay
 *    internal; the row view's #671 package-root exception was
 *    removed in #1046); RecipeFormPage renders the list from the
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
 * the built modules (both views ship in the built surface
 * and both stay off the built package root; page
 * composition is pinned by RecipeFormPage's own tests), and
 * the controlled / drag-free source scan was deleted — state
 * ownership and library imports are not observable from the
 * built output, while every rendered contract is pinned by
 * the SSR tests below.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { makeRenderList, registerDragHandleTests, registerEmptyAndIntentsTests, testListViewsShipInBuiltSurface } from "../../../test/listViewTests.js";
import * as recipeEditorViewsVoice from "../../../test/recipeEditorViewsVoiceShared.js";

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

void test("sectioned list (#1081): heading rows render as headers, step numbers skip headings, titles and the add-heading action render", async () => {
  const sectionedRows = [
    { key: "crust-h", kind: "heading", body: "For the crust" },
    { key: "mix", title: "Mix the dough", body: "Whisk the flour and salt." },
    { key: "chill", body: "Chill the dough." },
    { key: "fill-h", kind: "heading", body: "For the filling" },
    { key: "bake", body: "Fill and bake until golden." },
  ];
  const html = await renderList({
    rows: sectionedRows,
    onAdd: () => {
      /* noop */
    },
    onAddHeading: () => {
      /* noop */
    },
    onBodyChange: () => {
      /* noop */
    },
    onTitleChange: () => {
      /* noop */
    },
    onRemove: () => {
      /* noop */
    },
  });
  assert.ok(html.includes("For the crust"), "the first heading renders");
  assert.ok(html.includes("For the filling"), "the second heading renders");
  assert.ok(html.includes("Section heading 1"), "the heading field is named as a heading");
  assert.ok(
    html.includes("Remove section heading 1"),
    "the heading remove action is named as a heading",
  );
  assert.ok(html.includes("1."), "the first step number renders");
  assert.ok(html.includes("2."), "the second step number renders");
  assert.ok(html.includes("3."), "numbering continues across sections, skipping headings");
  assert.ok(!html.includes("4."), "headings never consume a step number");
  assert.ok(html.includes("Mix the dough"), "the step title renders");
  assert.ok(html.includes("+ Add heading"), "the add-heading action renders beside add");
});

void test("no add-heading intent (#1081): no add-heading action renders", async () => {
  const html = await renderList({ ...baseProps });
  assert.ok(!html.includes("+ Add heading"), "no add-heading action without its intent");
});

void test("RecipeInstructionListView and its rows render their names from the voice object", async () => {
  const { loadRuntime, render, noop } = recipeEditorViewsVoice;
  const { h, RecipeInstructionListView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeInstructionListView;
  const rowVoice = fixtureVoice.recipeInstructionRowView;
  const rows = [{ key: "sear", body: "Sear the chicken." }];
  const html = await render(
    h(RecipeInstructionListView, { rows, onAdd: noop, onBodyChange: noop, onRemove: noop }),
  );
  assert.ok(html.includes(v.label), "the list label renders");
  assert.ok(html.includes(v.addLabel), "the add label renders");
  assert.ok(html.includes(v.addInstructionLabel), "the add action's accessible name renders");
  assert.ok(html.includes(rowVoice.stepLabel(1)), "the step formatter names the first row");
  assert.ok(html.includes(rowVoice.removeStepLabel(1)), "the remove formatter names the first row");
  assert.ok(html.includes(rowVoice.removeLabel), "the remove label renders");
  const empty = await render(
    h(RecipeInstructionListView, { rows: [], onAdd: noop, onBodyChange: noop, onRemove: noop }),
  );
  assert.ok(empty.includes(v.emptyMessage), "the empty message renders");
});
