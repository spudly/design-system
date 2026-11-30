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
 * 1. The views are exported from the views barrel (the list
 *    view stays internal; the row view is also exported from
 *    the package root under the #671 exception); RecipeFormPage renders the list from the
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

import { loadInternalDist } from "../../../test/internalDist.js";

void test("the views ship in the built surface; the list stays internal, the row is public (#671)", async () => {
  const distRuntime = await loadInternalDist();
  assert.equal(typeof distRuntime.RecipeIngredientListView, "function");
  assert.equal(typeof distRuntime.RecipeIngredientRowView, "function");
  assert.equal(typeof distRuntime.DragHandleView, "function");
  const { readFileSync } = await import("node:fs");
  const { dirname, join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const rootTypes = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../../..", "dist", "index.d.ts"),
    "utf8",
  );
  assert.doesNotMatch(
    rootTypes,
    /\bRecipeIngredientListView\b/,
    "the list view stays off the public surface",
  );
  assert.match(
    rootTypes,
    /\bRecipeIngredientRowView\b/,
    "the row view is exported from the package root (#671)",
  );
});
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
type CreateElementFn = (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => unknown;
type RenderToStringFn = (node: unknown) => string;
type CreateConfigFn = (theme: unknown) => Record<string, unknown>;
type ViewFn = (props: Record<string, unknown>) => unknown;

async function renderList(props: Record<string, unknown>): Promise<string> {
  const { createElement: h } = (await import("react")) as { createElement: CreateElementFn };
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: RenderToStringFn;
  };
  // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the view under test; tests ship no page code
  const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
  const distRuntime = await loadInternalDist();
  const createTamaguiConfig = distRuntime.createTamaguiConfig as CreateConfigFn;
  const baseTheme = distRuntime.baseTheme;
  const RecipeIngredientListView = distRuntime.RecipeIngredientListView as ViewFn;
  const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
  const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    h(
      TamaguiProvider,
      {
        config,
        defaultTheme: "light",
      },
      h(
        voiceModule.VoiceProvider,
        { voice: voiceFixtures.fixtureVoice },
        h(RecipeIngredientListView, props),
      ),
    ),
  );
}
const baseProps = {
  rows,
  onAdd: () => { /* noop */ },
  onFieldChange: () => { /* noop */ },
  onRemove: () => { /* noop */ },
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
void test("default drag handle: the DS grip renders when no renderDragHandle is given (#878)", async () => {
  const html = await renderList({ ...baseProps });
  assert.ok(
    html.includes('aria-label="Drag to reorder"'),
    "the default DS grip renders on the rows",
  );
  assert.ok(!html.includes("HANDLE"), "no host handle renders");
});
void test("callback receives the DS grip: renderDragHandle gets the grip as its third argument (#926)", async () => {
  const { createElement: h } = await import("react");
  const received: unknown[] = [];
  const html = await renderList({
    ...baseProps,
    renderDragHandle: (_row: unknown, _index: unknown, grip: unknown) => {
      received.push(grip);
      return h("span", null, grip as never);
    },
  });
  assert.equal(received.length, rows.length, "the callback runs once per row");
  assert.ok(received.every((grip) => grip !== null && grip !== undefined), "every call receives a grip element");
  assert.ok(
    html.includes('aria-label="Drag to reorder"'),
    "the DS grip renders inside the host's wrapper",
  );
});
void test("empty list: the empty line renders and the add action stays", async () => {
  const html = await renderList({
    ...baseProps,
    rows: [],
  });
  assert.ok(html.includes("No ingredients yet"), "the empty line renders");
  assert.ok(html.includes("+ Add"), "the add action renders");
  assert.ok(!html.includes("Remove ingredient"), "no rows render");
});
void test("no intents: no add or remove actions render", async () => {
  const html = await renderList({
    rows,
  });
  assert.ok(!html.includes("+ Add"), "no add action without its intent");
  assert.ok(!html.includes("Remove ingredient"), "no remove actions without their intent");
  assert.ok(html.includes("Chicken breasts"), "the rows still render");
});
