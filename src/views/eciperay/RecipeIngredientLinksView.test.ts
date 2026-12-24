import assert from "node:assert/strict";
import test from "node:test";

import { readCode, typeBlock } from "../../../test/sourceRead.js";

const view = readCode("src/views/eciperay/RecipeIngredientLinksView.tsx");
const page = readCode("src/pages/eciperay/RecipeFormPage.tsx");
const viewsBarrel = readCode("package.json");

void test("the view renders through the section chrome with voice defaults", () => {
  assert.ok(view.includes("LabeledGroup"), "the section renders in the form's labeled-group chrome");
  assert.ok(view.includes("recipeIngredientLinksView"), "the copy resolves from the voice block");
  assert.ok(
    view.includes("headingProp ?? copy.heading") && view.includes("introProp ?? copy.intro"),
    "the heading and intro default from the voice with prop overrides",
  );
});

void test("the step summaries and warning format from the voice formatters", () => {
  assert.ok(view.includes("copy.stepSummary("), "each step line formats through the voice");
  assert.ok(view.includes("copy.stepNoneLabel"), "an unlinked step reads the voice's none label");
  assert.ok(
    view.includes("copy.unreferencedWarning("),
    "the unreferenced warning formats through the voice",
  );
  assert.ok(view.includes('variant="error"'), "the warning renders in the error text treatment");
});

void test("the actions render from their intents with the host's gating", () => {
  assert.ok(view.includes("disabled={!canLink}"), "the link action disables when linking cannot open");
  assert.ok(
    view.includes("isSuggestingLinks ? copy.suggestingLabel : copy.suggestLabel"),
    "the suggest action swaps to its busy label while a suggestion runs",
  );
  const props = typeBlock(view, "RecipeIngredientLinksViewProps");
  for (const prop of [
    "steps: RecipeIngredientLinkStep[]",
    "unreferencedIngredientNames?: string[]",
    "error?: string | null",
    "canLink?: boolean",
    "onLinkIngredients?: () => void",
    "onSuggestLinks?: () => void",
  ]) {
    assert.ok(props.includes(prop), `the props contract carries ${prop}`);
  }
});

void test("the section stays internal and RecipeFormPage renders it from its data prop", () => {
  assert.ok(viewsBarrel.includes("RecipeIngredientLinksView"), "its per-component view subpath exports the section view");
  assert.ok(page.includes("RecipeIngredientLinksView"), "the form page renders the section view");
  assert.ok(page.includes("ingredientLinks?:"), "the page takes the ingredientLinks data prop");
});
