/**
 * Contract + behavior tests for the sortable ingredient list
 * views (#130, tranche T4): RecipeIngredientListView (the list
 * chrome) and RecipeIngredientRowView (the row), landing the
 * settled #124 row contract ({key, quantity, unit, name}) under
 * Stephen's 2026-11-09 drag boundary — the DS owns the row
 * views and the list chrome, emitting field-change / add /
 * remove intents; hosts keep their drag containers and bind
 * the handle; no drag library enters the DS. Revised
 * 2026-11-26 on #878: the DS also owns the handle visual —
 * the list renders the DragHandleView grip by default, and
 * #926 inverts the slot: `renderDragHandle` receives that
 * DS-rendered grip as its third argument to wrap in the
 * host's activator — it no longer supplies its own visual.
 *
 * The contracts pinned here:
 * 1. The views are exported from its per-component view subpath (both stay
 *    internal; the row view's #671 package-root exception was
 *    removed in #1046); RecipeFormPage renders the list from the
 *    `ingredients` data prop — its former render slot was
 *    removed in #683, so the data prop is the only path.
 * 2. The views are controlled and drag-free: no state of their
 *    own, no drag library, no app imports — values cross as
 *    view-models and every intent reports the row's key.
 * 3. Behavior (SSR): the label and add action render when the
 *    add intent is provided; rows render their fields with
 *    per-row accessible names and the host-bound handle node;
 *    the remove action renders only with its intent; an empty
 *    list renders its empty line instead of rows.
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

testListViewsShipInBuiltSurface("RecipeIngredientListView", "RecipeIngredientRowView");
const rows = [
  {
    key: "chicken",
    quantity: "1 1/2",
    unit: "lb",
    name: "Chicken breasts",
  },
  {
    key: "garlic",
    quantity: "4",
    unit: "",
    name: "Garlic cloves",
  },
];

const renderList = makeRenderList("RecipeIngredientListView");
const baseProps = {
  rows,
  onAdd: () => {
    /* noop */
  },
  onFieldChange: () => {
    /* noop */
  },
  onRemove: () => {
    /* noop */
  },
};
void test("populated list: label, add action, row values, handles, and remove actions render", async () => {
  const { createElement: h } = await import("react");
  const html = await renderList({
    ...baseProps,
    renderDragHandle: () => h("span", null, "HANDLE"),
  });
  assert.ok(html.includes("Ingredients"), "the section label renders");
  assert.ok(html.includes("+ Add"), "the add action renders");
  assert.ok(html.includes("Chicken breasts"), "the first row's name renders");
  assert.ok(html.includes("Garlic cloves"), "the second row's name renders");
  assert.ok(html.includes("HANDLE"), "the host-bound drag handles render");
  assert.ok(html.includes("Remove"), "the remove actions render");
  assert.ok(html.includes("Remove ingredient 1"), "the first remove action is named by position");
  assert.ok(html.includes("Ingredient 2 quantity"), "the row fields are named by position");
});
registerDragHandleTests(renderList, baseProps, rows.length);
registerEmptyAndIntentsTests(renderList, baseProps, rows, {
  emptyLine: "No ingredients yet",
  removeLabel: "Remove ingredient",
  firstRowText: "Chicken breasts",
});

void test("grouped list (#1081): heading rows render as group headers and the add-heading action renders", async () => {
  const groupedRows = [
    { key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" },
    { key: "sauce-h", kind: "heading", quantity: "", unit: "", name: "For the sauce" },
    { key: "cream", quantity: "1", unit: "cup", name: "Heavy cream" },
  ];
  const html = await renderList({
    rows: groupedRows,
    onAdd: () => {
      /* noop */
    },
    onAddHeading: () => {
      /* noop */
    },
    onFieldChange: () => {
      /* noop */
    },
    onRemove: () => {
      /* noop */
    },
  });
  assert.ok(html.includes("For the sauce"), "the group heading renders");
  assert.ok(html.includes("Ingredient heading 2"), "the heading field is named as a heading");
  assert.ok(
    html.includes("Remove ingredient heading 2"),
    "the heading remove action is named as a heading",
  );
  assert.ok(html.includes("+ Add heading"), "the add-heading action renders beside add");
});

void test("RecipeIngredientListView and its rows render their names from the voice object", async () => {
  const { loadRuntime, render, noop } = recipeEditorViewsVoice;
  const { h, RecipeIngredientListView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeIngredientListView;
  const rowVoice = fixtureVoice.recipeIngredientRowView;
  const rows = [{ key: "chicken", quantity: "1", unit: "lb", name: "Chicken" }];
  const html = await render(
    h(RecipeIngredientListView, { rows, onAdd: noop, onFieldChange: noop, onRemove: noop }),
  );
  assert.ok(html.includes(v.label), "the list label renders");
  assert.ok(html.includes(v.addLabel), "the add label renders");
  assert.ok(html.includes(v.addIngredientLabel), "the add action's accessible name renders");
  assert.ok(html.includes(rowVoice.quantityPlaceholder), "the quantity placeholder renders");
  assert.ok(html.includes(rowVoice.unitPlaceholder), "the unit placeholder renders");
  assert.ok(html.includes(rowVoice.namePlaceholder), "the name placeholder renders");
  assert.ok(html.includes(rowVoice.quantityLabel(1)), "the quantity formatter names the first row");
  assert.ok(html.includes(rowVoice.unitLabel(1)), "the unit formatter names the first row");
  assert.ok(html.includes(rowVoice.nameLabel(1)), "the name formatter names the first row");
  assert.ok(html.includes(rowVoice.removeLabel), "the remove label renders");
  assert.ok(
    html.includes(rowVoice.removeIngredientLabel(1)),
    "the remove formatter names the first row",
  );
  const empty = await render(
    h(RecipeIngredientListView, { rows: [], onAdd: noop, onFieldChange: noop, onRemove: noop }),
  );
  assert.ok(empty.includes(v.emptyMessage), "the empty message renders");
});

void test("reference list (#1234): recipe rows, the add-recipe action, and the picker render", async () => {
  const referenceRows = [
    { key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" },
    { key: "ranch", kind: "recipe", quantity: "2", unit: "", name: "Yogurt Ranch Dressing" },
  ];
  const html = await renderList({
    rows: referenceRows,
    onAdd: () => {
      /* noop */
    },
    onAddRecipeReference: () => {
      /* noop */
    },
    onFieldChange: () => {
      /* noop */
    },
    onRemove: () => {
      /* noop */
    },
    referencePicker: {
      search: "",
      onSearchChange: () => {
        /* noop */
      },
      options: [{ id: "gravy", title: "Pan Gravy", detail: "Makes 2 servings" }],
      onSelect: () => {
        /* noop */
      },
    },
  });
  assert.ok(html.includes("Yogurt Ranch Dressing"), "the reference row's component title renders");
  assert.ok(
    html.includes("Recipe reference 2 servings"),
    "the reference servings field is named as a reference",
  );
  assert.ok(
    html.includes("Remove recipe reference 2"),
    "the reference remove action is named as a reference",
  );
  assert.ok(html.includes("+ Add recipe"), "the add-recipe-reference action renders beside add");
  assert.ok(html.includes("Add recipe reference"), "the add action's accessible name renders");
  assert.ok(html.includes("Pan Gravy"), "the picker's options render below the rows");
  assert.ok(html.includes("Makes 2 servings"), "the picker's option detail renders");
});

void test("reference list (#1234): no add-recipe action or picker without their props", async () => {
  const html = await renderList({ ...baseProps });
  assert.ok(!html.includes("+ Add recipe"), "the add-recipe action renders only with its intent");
  assert.ok(!html.includes("Pan Gravy"), "no picker renders without the referencePicker prop");
});
