/**
 * Contract + behavior tests for TabBarView (#933): the
 * DS-owned bottom tab bar AppShellPage renders from its
 * `tabBar` data prop for react-navigation hosts.
 *
 * The contracts pinned here:
 * 1. The view ships in the built views barrel (internal
 *    surface only) and stays off the built package root —
 *    no new package export of any kind (#298).
 * 2. Identity → glyph: the view maps each tab's id through
 *    the shared #880 map into the Tabs widget's icon names;
 *    an unknown id carries no icon (label-only, the #880
 *    default). No icon name crosses the view's own props —
 *    the host passes id + label only.
 * 3. Selection: the Tabs element receives `value` from
 *    `activeTabId` ("" when null) and the host's
 *    `onTabSelect` verbatim as its change callback, so a
 *    press reports the tab's id to the host, which owns
 *    the state. A tab's `accessibilityLabel` forwards to
 *    the tab item; without one, no override is set.
 * 4. The bar's surface is the ActionBar at the bottom in
 *    flow pinning — the shell renders it after the content
 *    slot, at its bottom edge.
 * 5. AppShellPage forwards its `tabBar` data to the view
 *    unchanged and renders no view without the prop.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");

const noopTabSelect = () => { /* noop */ };

function screenChildren(tree: TestElement): TestElement[] {
  const children = (tree.props.children as TestElement).props.children as unknown[];
  return children.filter(
    (el): el is TestElement => typeof el === "object" && el !== null,
  );
}

void test("the view ships in the built views barrel and stays off the built package root", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.TabBarView, "function");
  const rootTypes = readFileSync(join(root, "dist", "index.d.ts"), "utf8");
  assert.doesNotMatch(rootTypes, /TabBarView/);
});

void test("identity maps to glyphs through the shared map; unknown ids render label-only", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const onTabSelect = noopTabSelect;
  const tree = TabBarView({
    tabs: [
      { id: "home", label: "Home" },
      { id: "recipes", label: "Recipes", accessibilityLabel: "My recipes" },
      { id: "settings", label: "Settings" },
    ],
    activeTabId: "recipes",
    onTabSelect,
    label: "Eciperay sections",
  });
  assert.equal(tree.type, dist.ActionBar, "the bar's surface is the ActionBar");
  assert.equal(tree.props.placement, "bottom");
  assert.equal(tree.props.pinning, "flow");
  const tabsEl = tree.props.children as TestElement;
  assert.equal(tabsEl.type, dist.Tabs, "the tabs render through the one Tabs widget");
  assert.deepEqual(tabsEl.props.tabs, [
    { value: "home", label: "Home", icon: "home" },
    { value: "recipes", label: "Recipes", icon: "recipes", accessibilityLabel: "My recipes" },
    { value: "settings", label: "Settings" },
  ]);
  assert.equal(tabsEl.props.value, "recipes");
  assert.equal(tabsEl.props.onValueChange, onTabSelect, "selection reports to the host verbatim");
  assert.equal(tabsEl.props.label, "Eciperay sections");
});

void test("a null active tab forwards the empty value", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const tree = TabBarView({
    tabs: [{ id: "home", label: "Home" }],
    activeTabId: null,
    onTabSelect: () => { /* noop */ },
  });
  const tabsEl = tree.props.children as TestElement;
  assert.equal(tabsEl.props.value, "");
});

void test("AppShellPage renders the tab bar from its tabBar data and omits it otherwise", async () => {
  const pages = (await import("../../../dist/pages/eciperay/AppShellPage.js")) as Record<
    string,
    unknown
  >;
  const dist = await loadInternalDist();
  const AppShellPage = pages.AppShellPage as (props: Record<string, unknown>) => TestElement;
  const tabBar = {
    tabs: [{ id: "home", label: "Home" }],
    activeTabId: "home",
    onTabSelect: () => { /* noop */ },
  };
  const base = {
    brand: { label: "Eciperay", href: "/" },
    navItems: [],
    activeItemId: null,
    children: "PAGE",
  };
  const withBar = screenChildren(AppShellPage({ ...base, tabBar }));
  const barEl = withBar.find((el) => el.type === dist.TabBarView);
  assert.ok(barEl, "the shell renders TabBarView when tabBar data is present");
  assert.deepEqual(
    { tabs: barEl.props.tabs, activeTabId: barEl.props.activeTabId },
    { tabs: tabBar.tabs, activeTabId: "home" },
    "the tab data crosses unchanged",
  );
  const withoutBar = screenChildren(AppShellPage(base));
  assert.equal(
    withoutBar.find((el) => el.type === dist.TabBarView),
    undefined,
    "no tabBar data — no tab bar",
  );
});
