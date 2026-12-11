/**
 * Contract + behavior tests for TabBarView (#933): the
 * DS-owned bottom tab bar AppShellPage renders from its
 * `tabBar` data prop for react-navigation hosts.
 *
 * The contracts pinned here:
 * 1. The view ships in the built views barrel and — since
 *    the #1162/#1164 host-inlining tranche — on the built
 *    package root as a named exception: AppShellPage renders
 *    it from its `tabBar` data prop, so an inlined host copy
 *    of the shell composes it from the root.
 * 2. Type → glyph (#1079): the view maps each tab's explicit
 *    nav-item `type` through the shared nav-item map into the
 *    Tabs widget's icon names — the type wins over the id, so
 *    a host route id renders its type's DS web icon. With no
 *    `type`, the legacy #880 id lookup is the fallback; a tab
 *    with neither carries no icon (label-only). No icon name
 *    crosses the view's own props — the host passes
 *    id + label + type only.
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
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};

const noopTabSelect = () => {
  /* noop */
};

function screenChildren(tree: TestElement): TestElement[] {
  const children = (tree.props.children as TestElement).props.children as unknown[];
  return children.filter((el): el is TestElement => typeof el === "object" && el !== null);
}

void test("the view ships in the built views barrel and on the built package root (#1162/#1164 exception)", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.TabBarView, "function");
  const rootTypes = readRepoFile("dist/index.d.ts");
  assert.match(rootTypes, /TabBarView/, "the root export is the #1162/#1164 named exception");
});

void test("identity maps to glyphs through the shared map; unknown ids render label-only", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const onTabSelect = noopTabSelect;
  const tree = TabBarView({
    tabs: [
      { id: "home", label: "Home" },
      { id: "recipes", label: "Recipes", accessibilityLabel: "My recipes" },
      { id: "mystery", label: "Mystery" },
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
    { value: "mystery", label: "Mystery" },
  ]);
  assert.equal(tabsEl.props.value, "recipes");
  assert.equal(tabsEl.props.onValueChange, onTabSelect, "selection reports to the host verbatim");
  assert.equal(tabsEl.props.label, "Eciperay sections");
});

void test("an explicit nav-item type renders its DS icon regardless of the tab id (#1079)", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const tree = TabBarView({
    tabs: [
      // Host route ids that are not type names: the icon must follow `type`.
      { id: "tabs/meal-plans", type: "meals", label: "Meal plans" },
      { id: "tabs/account", type: "profile", label: "Profile" },
      // An explicit type also wins over a conflicting legacy id match.
      { id: "home", type: "recipes", label: "Recipes" },
    ],
    activeTabId: "tabs/meal-plans",
    onTabSelect: noopTabSelect,
  });
  const tabsEl = tree.props.children as TestElement;
  assert.deepEqual(tabsEl.props.tabs, [
    { value: "tabs/meal-plans", label: "Meal plans", icon: "meals" },
    { value: "tabs/account", label: "Profile", icon: "profile" },
    { value: "home", label: "Recipes", icon: "recipes" },
  ]);
});

void test("the Emindray types render their DS glyphs (#1181)", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const tree = TabBarView({
    tabs: [
      { id: "verses", type: "verses", label: "My verses" },
      { id: "search", type: "find", label: "Search" },
      { id: "review", type: "review", label: "Review" },
      { id: "settings", type: "settings", label: "Settings" },
    ],
    activeTabId: "verses",
    onTabSelect: noopTabSelect,
    label: "Emindray sections",
  });
  const tabsEl = tree.props.children as TestElement;
  assert.deepEqual(tabsEl.props.tabs, [
    { value: "verses", label: "My verses", icon: "verses" },
    { value: "search", label: "Search", icon: "search" },
    { value: "review", label: "Review", icon: "review" },
    { value: "settings", label: "Settings", icon: "settings" },
  ]);
});

void test("the immersive presentation renders no tab bar (#1181)", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => unknown;
  const tree = TabBarView({
    tabs: [{ id: "verses", type: "verses", label: "My verses" }],
    activeTabId: null,
    onTabSelect: noopTabSelect,
    presentation: "immersive",
    immersiveContent: "DRILL SURFACE",
  });
  assert.equal(tree, null, "immersive suppresses the bar entirely");
});

void test("a null active tab forwards the empty value", async () => {
  const dist = await loadInternalDist();
  const TabBarView = dist.TabBarView as (props: Record<string, unknown>) => TestElement;
  const tree = TabBarView({
    tabs: [{ id: "home", label: "Home" }],
    activeTabId: null,
    onTabSelect: () => {
      /* noop */
    },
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
    onTabSelect: () => {
      /* noop */
    },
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
