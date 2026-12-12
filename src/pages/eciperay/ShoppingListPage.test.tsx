/**
 * Tests for ShoppingListPage (#1032 tranche 9): a meal plan's
 * shopping list — a plain function, called directly with its
 * element tree inspected, and SSR-rendered. Fixtures are the
 * stories' shoppingListFixture. (The loading state is
 * SSR-rendered by MealsHubPage's suite already; here it is
 * pinned at the element-tree level, and the focus is the
 * non-loading behavior.)
 *
 * The pins: the title always renders, each line renders as a
 * CheckboxField list row in host order with its detail
 * composed here — quantity and "optional" joined by the
 * middle dot, null when neither — the checked state
 * controlled by the line, a toggle reporting the line's key
 * (and only that line's key), and the empty list's
 * EmptyState.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findAllByType, findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/ShoppingListPage.js")) as Record<
      string,
      unknown
    >;
    const fixtureModule = (await import(
      "../../../dist/pages/shared/fixtures/shoppingListFixture.js"
    )) as Record<string, unknown>;
    return {
      ShoppingListPage: pageModule.ShoppingListPage,
      shoppingListFixture: fixtureModule.shoppingListFixture,
    };
  });
}

type PageComponent = (props: Record<string, unknown>) => unknown;
type Line = { key: string; name: string; quantityLabel?: string | null; isOptional?: boolean; isChecked: boolean };

async function fixtureLines(): Promise<Line[]> {
  const runtime = await loadRuntime();
  return (runtime.shoppingListFixture as { lines: Line[] }).lines;
}

void test("ShoppingListPage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.ShoppingListPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /ShoppingListPage/);
  assert.match(types, /type ShoppingListPageProps/);
  assert.match(types, /type ShoppingListPageLine/);
});

void test("each line renders as a list row in host order with its detail composed from quantity and optional", async () => {
  const runtime = await loadRuntime();
  const lines = await fixtureLines();
  const Page = runtime.ShoppingListPage as PageComponent;
  const tree = Page({ lines, onToggleLine: () => undefined });
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(texts.includes("Shopping list"), "the title renders above the lines");
  const rows = findAllByType(tree, runtime.CheckboxField);
  assert.deepEqual(
    rows.map((row) => [row.props.label, row.props.detail, row.props.checked]),
    [
      ["Chicken breast", "2 lb", true],
      ["Heavy cream", "1 pint", false],
      ["Baby spinach", "5 oz", false],
      ["Parmesan, grated", "1 cup · optional", false],
      ["Cocoa powder", null, false],
    ],
    "quantity and the optional marker join with the middle dot; a line with neither gets a null detail",
  );
  for (const row of rows) {
    assert.equal(row.props.separator, true, "each row takes the list shape's separator");
    assert.equal(row.props.strikeWhenChecked, true, "and the struck-through checked treatment");
  }
});

void test("toggling a row reports that line's key — and only that key", async () => {
  const runtime = await loadRuntime();
  const lines = await fixtureLines();
  const Page = runtime.ShoppingListPage as PageComponent;
  const toggled: string[] = [];
  const tree = Page({
    lines,
    onToggleLine: (key: string) => {
      toggled.push(key);
    },
  });
  const rows = findAllByType(tree, runtime.CheckboxField);
  (rows[3]?.props.onCheckedChange as () => void)();
  assert.deepEqual(toggled, ["parmesan"], "the fourth row reports its own key");
  (rows[0]?.props.onCheckedChange as () => void)();
  assert.deepEqual(toggled, ["parmesan", "chicken-breast"], "the checked row reports its key too");
});

void test("an empty list renders the EmptyState under the title, with no rows", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ShoppingListPage as PageComponent;
  const tree = Page({ lines: [], onToggleLine: () => undefined });
  const states = findAllByType(tree, runtime.EmptyState);
  assert.equal(states.length, 1);
  assert.equal(states[0]?.props.title, "No items on this list.");
  assert.equal(findAllByType(tree, runtime.CheckboxField).length, 0, "no rows in the empty state");
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(texts.includes("Shopping list"), "the title still renders");
});

void test("loading renders exactly three dummy list rows and none of the real lines", async () => {
  const runtime = await loadRuntime();
  const lines = await fixtureLines();
  const Page = runtime.ShoppingListPage as PageComponent;
  const tree = Page({ lines, loading: true, onToggleLine: () => undefined });
  assert.equal(findAllByType(tree, runtime.LoadingListItem).length, 3, "three skeleton rows (#278)");
  assert.equal(findAllByType(tree, runtime.CheckboxField).length, 0, "the real lines do not render");
  assert.equal(findAllByType(tree, runtime.EmptyState).length, 0, "no empty state while loading");
});

void test("SSR: the lines render with their composed details, checked and unchecked alike", async () => {
  const runtime = await loadRuntime();
  const lines = await fixtureLines();
  const Page = runtime.ShoppingListPage as PageComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(
    React.createElement(Page, { lines, onToggleLine: () => undefined }),
  );
  assert.ok(html.includes("Shopping list"), "the title renders");
  for (const text of ["Chicken breast", "2 lb", "Parmesan, grated", "1 cup", "optional", "Cocoa powder"]) {
    assert.ok(html.includes(text), `the list renders "${text}"`);
  }
  const chicken = html.indexOf("Chicken breast");
  const cocoa = html.indexOf("Cocoa powder");
  assert.ok(chicken !== -1 && cocoa !== -1 && chicken < cocoa, "the lines render in host order");

  const empty = await renderToHtml(
    React.createElement(Page, { lines: [], onToggleLine: () => undefined }),
  );
  assert.ok(empty.includes("No items on this list."), "the empty state renders its message");
});
