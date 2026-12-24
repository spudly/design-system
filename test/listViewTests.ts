/**
 * Shared contract-test scaffolding for the sortable recipe
 * list views (#979 tranche 2): RecipeIngredientListView and
 * RecipeInstructionListView carried near-identical copies of
 * the built-surface test, the SSR list renderer, and the two
 * drag-handle tests. The common core lives here; each view's
 * test file keeps its own rows, base props, and content pins.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "./internalDist.js";
import { readRepoFile } from "./sourceRead.js";
import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

type ViewFn = (props: Record<string, unknown>) => unknown;

/** The ./pages/* subpath keys in package.json, one per line (#1270). */
function pagesSubpathNames(): string {
  return Object.keys(
    (JSON.parse(readRepoFile("package.json")) as { exports: Record<string, unknown> }).exports,
  )
    .filter((key) => key.startsWith("./pages/"))
    .join("\n");
}


/** The built-surface pin: both views ship on their per-component ./views/<host>/<Name> subpaths only (#1270; #1046 removed the #671 root exception; #1258 removed the root). */
export function testListViewsShipInBuiltSurface(listName: string, rowName: string): void {
  void test("the views ship in the built surface via ./views, never as page exports (#1046, #1258)", async () => {
    const distRuntime = await loadInternalDist();
    assert.equal(typeof distRuntime[listName], "function");
    assert.equal(typeof distRuntime[rowName], "function");
    assert.equal(typeof distRuntime.DragHandleView, "function");
    const viewsTypes =
      readRepoFile(`dist/views/eciperay/${listName}.d.ts`) +
      readRepoFile(`dist/views/eciperay/${rowName}.d.ts`);
    assert.match(
      viewsTypes,
      new RegExp(String.raw`\b${listName}\b`),
      "the list view ships on its per-component ./views subpath",
    );
    assert.match(
      viewsTypes,
      new RegExp(String.raw`\b${rowName}\b`),
      "the row view ships on its per-component ./views subpath",
    );
    assert.doesNotMatch(
      pagesSubpathNames(),
      new RegExp(String.raw`\b${listName}\b`),
      "the list view is not a page export — the #671 root exception stays removed",
    );
  });
}

/** Build the SSR renderer for one list view from the built dist surface. */
export function makeRenderList(listName: string): (props: Record<string, unknown>) => Promise<string> {
  return async (props: Record<string, unknown>): Promise<string> => {
    const { h, dist } = await loadSsrCore();
    return renderSsr(h(dist[listName] as ViewFn, props), { voice: true });
  };
}

function registerDefaultDragHandleTest(
  renderList: (props: Record<string, unknown>) => Promise<string>,
  baseProps: Record<string, unknown>,
): void {
  void test("default drag handle: the DS grip renders when no renderDragHandle is given (#878)", async () => {
    const html = await renderList({ ...baseProps });
    assert.ok(
      html.includes('aria-label="Drag to reorder"'),
      "the default DS grip renders on the rows",
    );
    assert.ok(!html.includes("HANDLE"), "no host handle renders");
  });
}

function registerCallbackDragHandleTest(
  renderList: (props: Record<string, unknown>) => Promise<string>,
  baseProps: Record<string, unknown>,
  rowCount: number,
): void {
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
    assert.equal(received.length, rowCount, "the callback runs once per row");
    assert.ok(
      received.every((grip) => grip !== null && grip !== undefined),
      "every call receives a grip element",
    );
    assert.ok(
      html.includes('aria-label="Drag to reorder"'),
      "the DS grip renders inside the host's wrapper",
    );
  });
}

/** The two drag-handle tests both list views share verbatim (#878, #926). */
export function registerDragHandleTests(
  renderList: (props: Record<string, unknown>) => Promise<string>,
  baseProps: Record<string, unknown>,
  rowCount: number,
): void {
  registerDefaultDragHandleTest(renderList, baseProps);
  registerCallbackDragHandleTest(renderList, baseProps, rowCount);
}

/** The empty-list and no-intents tests both list views share verbatim (#979 final tranche). */
export function registerEmptyAndIntentsTests(
  renderList: (props: Record<string, unknown>) => Promise<string>,
  baseProps: Record<string, unknown>,
  rows: unknown,
  labels: { emptyLine: string; removeLabel: string; firstRowText: string },
): void {
  void test("empty list: the empty line renders and the add action stays", async () => {
    const html = await renderList({
      ...baseProps,
      rows: [],
    });
    assert.ok(html.includes(labels.emptyLine), "the empty line renders");
    assert.ok(html.includes("+ Add"), "the add action renders");
    assert.ok(!html.includes(labels.removeLabel), "no rows render");
  });
  void test("no intents: no add or remove actions render", async () => {
    const html = await renderList({
      rows,
    });
    assert.ok(!html.includes("+ Add"), "no add action without its intent");
    assert.ok(!html.includes(labels.removeLabel), "no remove actions without their intent");
    assert.ok(html.includes(labels.firstRowText), "the rows still render");
  });
}
