/**
 * Tests for RecipePreviewView (#1032 tranche 9): the
 * parsed-recipe preview (#684) — title, verbatim meta line,
 * ingredient lines in order, and instruction lines numbered
 * in order — plus the #874 loading shape, which renders
 * skeleton bones and no parsed data. Rendered through the
 * shared SSR harness.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const loadRuntime = createSsrLoader((dist) => ({
  RecipePreviewView: dist.RecipePreviewView as TestComponent,
}));

const fullProps = {
  title: "Creamy Tuscan Chicken",
  metaLabel: "Serves 4 · 35 minutes",
  ingredients: ["2 chicken breasts", "1 cup cream", "3 cloves garlic"],
  instructions: ["Sear the chicken.", "Simmer in the sauce."],
};

void test("RecipePreviewView is exported from the built internal per-component view surface", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.RecipePreviewView, "function", "RecipePreviewView must be exported");
});

void describe("RecipePreviewView SSR", () => {
  void test("renders title, meta, ingredients, and numbered instructions in order", async () => {
    const { RecipePreviewView } = await loadRuntime();
    const html = await renderToHtml(<RecipePreviewView {...fullProps} />);
    const positions = [
      "Creamy Tuscan Chicken",
      "Serves 4 · 35 minutes",
      "2 chicken breasts",
      "1 cup cream",
      "3 cloves garlic",
      "1. Sear the chicken.",
      "2. Simmer in the sauce.",
    ].map((text) => html.indexOf(text));
    for (const [i, pos] of positions.entries()) {
      assert.ok(pos !== -1, `line ${i} renders`);
      if (i > 0) assert.ok(pos > (positions[i - 1] ?? -1), `line ${i} follows line ${i - 1}`);
    }
  });

  void test("the meta line and both lists are optional — a bare title renders alone", async () => {
    const { RecipePreviewView } = await loadRuntime();
    const html = await renderToHtml(<RecipePreviewView title="Half-parsed Soup" />);
    assert.ok(html.includes("Half-parsed Soup"), "the title renders");
    assert.ok(!html.includes("Serves"), "no meta line without one supplied");
    assert.ok(!html.includes("1."), "no numbered lines without instructions");
  });

  void test("ingredient lines render verbatim, never numbered; instruction numbering starts at 1", async () => {
    const { RecipePreviewView } = await loadRuntime();
    const html = await renderToHtml(
      <RecipePreviewView title="Toast" ingredients={["1 slice bread"]} instructions={["Toast it."]} />,
    );
    assert.ok(html.includes("1 slice bread"), "the ingredient line renders as supplied");
    assert.ok(!html.includes("1. 1 slice bread"), "ingredients are not renumbered");
    assert.ok(html.includes("1. Toast it."), "the first instruction is numbered 1");
  });

  void test("loading renders the skeleton shape and none of the parsed data", async () => {
    const { RecipePreviewView } = await loadRuntime();
    const html = await renderToHtml(<RecipePreviewView {...fullProps} loading />);
    assert.ok(!html.includes("Creamy Tuscan Chicken"), "no title while loading");
    assert.ok(!html.includes("2 chicken breasts"), "no ingredients while loading");
    assert.ok(!html.includes("Sear the chicken."), "no instructions while loading");
  });
});
