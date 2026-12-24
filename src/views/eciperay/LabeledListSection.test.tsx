/**
 * Tests for LabeledListSection (#1032 tranche 9): the
 * labeled-list chrome shared by the recipe form's sortable
 * list views — label, intent-gated add actions in the label
 * row (the primary add and the #1081 secondary add-heading),
 * the empty line, and the row stack. An internal helper (not
 * on its per-component view subpath), loaded from its built module directly
 * and rendered through the shared SSR harness.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const loadSection = createDistModuleLoader("views/eciperay/LabeledListSection", (mod) => ({
  LabeledListSection: mod.LabeledListSection as TestComponent,
}));

const baseProps = {
  label: "Ingredients",
  addLabel: "+ Add",
  addAccessibilityLabel: "Add ingredient",
  emptyMessage: "No ingredients yet",
};

void test("LabeledListSection stays off its per-component view subpath but loads as its own module", async () => {
  const dist = await loadInternalDist();
  assert.equal(dist.LabeledListSection, undefined, "internal helper — no barrel export");
  const { LabeledListSection } = await loadSection();
  assert.equal(typeof LabeledListSection, "function", "the built module carries the section");
});

void describe("LabeledListSection SSR", () => {
  void test("a populated section renders its label and rows, not the empty line", async () => {
    const { LabeledListSection } = await loadSection();
    const html = await renderToHtml(
      <LabeledListSection {...baseProps} isEmpty={false}>
        <span>2 cups flour</span>
      </LabeledListSection>,
    );
    assert.ok(html.includes("Ingredients"), "the section label renders");
    assert.ok(html.includes("2 cups flour"), "the rows render");
    assert.ok(!html.includes("No ingredients yet"), "no empty line over a populated list");
  });

  void test("an empty section renders the empty line instead of rows", async () => {
    const { LabeledListSection } = await loadSection();
    const html = await renderToHtml(
      <LabeledListSection {...baseProps} isEmpty>
        <span>2 cups flour</span>
      </LabeledListSection>,
    );
    assert.ok(html.includes("No ingredients yet"), "the empty line renders");
    assert.ok(!html.includes("2 cups flour"), "rows are held back while the list is empty");
  });

  void test("the add action renders only with its intent", async () => {
    const { LabeledListSection } = await loadSection();
    const bare = await renderToHtml(<LabeledListSection {...baseProps} isEmpty />);
    assert.ok(!bare.includes("+ Add"), "no add action without onAdd");
    const withAdd = await renderToHtml(
      <LabeledListSection {...baseProps} isEmpty onAdd={() => {}} />,
    );
    assert.ok(withAdd.includes("+ Add"), "the add action renders beside the label with its intent");
    assert.ok(withAdd.includes("Add ingredient"), "the add action carries its accessible name");
  });

  void test("the secondary add renders beside the primary, only with its intent and label", async () => {
    const { LabeledListSection } = await loadSection();
    const secondaryOnly = await renderToHtml(
      <LabeledListSection
        {...baseProps}
        isEmpty
        secondaryAddLabel="+ Add heading"
        onSecondaryAdd={() => {}}
      />,
    );
    assert.ok(
      secondaryOnly.includes("+ Add heading"),
      "the secondary add can stand alone in the row",
    );
    assert.ok(!secondaryOnly.includes("+ Add<"), "the primary add stays absent without its intent");
    const both = await renderToHtml(
      <LabeledListSection
        {...baseProps}
        isEmpty
        onAdd={() => {}}
        secondaryAddLabel="+ Add heading"
        onSecondaryAdd={() => {}}
      />,
    );
    assert.ok(
      both.indexOf("+ Add") < both.indexOf("+ Add heading"),
      "the primary add precedes the secondary in the label row",
    );
    const unlabeled = await renderToHtml(
      <LabeledListSection {...baseProps} isEmpty onSecondaryAdd={() => {}} />,
    );
    assert.ok(!unlabeled.includes("Add heading"), "an intent without its label renders no action");
  });
});
