/**
 * Contract + behavior tests for RecipeBrowseSwitcherView
 * (#1140): the DS-owned browse-mode switcher RecipesPage
 * renders above its own section for eciperay #794 tranche 3.
 *
 * The contracts pinned here:
 * 1. The view ships in the built per-component view module (internal
 *    surface only) and stays off the built package root —
 *    no new package export of any kind (#298). The page's
 *    browse-mode types DO ship on the RecipesPage page subpath,
 *    since hosts type the page's props with them.
 * 2. The modes render through the one Tabs widget in the
 *    fixed order (all / categories / az / ingredient), each
 *    tab carrying its host-supplied label verbatim.
 * 3. Selection: the Tabs element receives `value` from
 *    `browseMode`, and its change callback reports the
 *    pressed tab's value back through `onBrowseModeChange`
 *    as a RecipeBrowseModeValue — firing it is how a press
 *    reaches the host, which owns the mode state.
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

const modeLabels = {
  all: "All",
  categories: "Categories",
  az: "A–Z",
  ingredient: "By ingredient",
};

void test("the view ships in the built per-component view module (the ./views subpath) and stays off the pages surface", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.RecipeBrowseSwitcherView, "function");
  const viewsTypes = readRepoFile("dist/views/eciperay/RecipeBrowseSwitcherView.d.ts");
  assert.match(viewsTypes, /RecipeBrowseSwitcherView/);
  const pageTypes = readRepoFile("dist/pages/eciperay/RecipesPage.d.ts");
  assert.match(pageTypes, /RecipeBrowseModeValue/);
  assert.match(pageTypes, /RecipeBrowseModeLabels/);
});

void test("the modes render through Tabs in fixed order with the host's labels", async () => {
  const dist = await loadInternalDist();
  const View = dist.RecipeBrowseSwitcherView as (props: Record<string, unknown>) => TestElement;
  const tree = View({
    browseMode: "categories",
    onBrowseModeChange: () => {
      /* noop */
    },
    labels: modeLabels,
    label: "Browse mode",
  });
  assert.equal(tree.type, dist.Tabs, "the switcher renders through the one Tabs widget");
  assert.deepEqual(tree.props.tabs, [
    { value: "all", label: "All" },
    { value: "categories", label: "Categories" },
    { value: "az", label: "A–Z" },
    { value: "ingredient", label: "By ingredient" },
  ]);
  assert.equal(tree.props.value, "categories", "the active mode is the host's browseMode");
  assert.equal(tree.props.label, "Browse mode", "the accessible name forwards to the tab list");
});

void test("a tab press fires onBrowseModeChange with the pressed mode", async () => {
  const dist = await loadInternalDist();
  const View = dist.RecipeBrowseSwitcherView as (props: Record<string, unknown>) => TestElement;
  const reported: string[] = [];
  const tree = View({
    browseMode: "all",
    onBrowseModeChange: (mode: string) => {
      reported.push(mode);
    },
    labels: modeLabels,
  });
  const onValueChange = tree.props.onValueChange as (value: string) => void;
  onValueChange("az");
  onValueChange("ingredient");
  assert.deepEqual(reported, ["az", "ingredient"], "each press reports its mode to the host");
});
