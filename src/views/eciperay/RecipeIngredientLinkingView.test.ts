import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  readCode,
  readTypes,
  typeBlock,
} from "../../test/sourceRead.js";

const viewPath = new URL("./RecipeIngredientLinkingView.tsx", import.meta.url);
const pagePath = new URL(
  "../../pages/eciperay/RecipeFormPage.tsx",
  import.meta.url,
);
const view = readCode(viewPath);
const page = readCode(pagePath);
const viewsIndex = readFileSync(new URL("../index.ts", import.meta.url), "utf8");

void test("the walk-through renders in the DS dialog with voice copy", () => {
  assert.ok(view.includes("Dialog"), "the walk-through renders in the DS dialog");
  assert.ok(view.includes("recipeIngredientLinkingView"), "the copy resolves from the voice block");
  assert.ok(
    view.includes("copy.heading(stepIndex + 1, stepCount)"),
    "the heading formats from the step position and total",
  );
  assert.ok(
    view.includes("copy.noTextMessage"),
    "an empty step body falls back to the voice's no-text wording",
  );
});

void test("the check rows render through CheckboxField and report link ids", () => {
  assert.ok(view.includes("CheckboxField"), "the rows render through the DS checkbox field");
  assert.ok(
    view.includes("onToggleIngredient?.(ingredient.id)"),
    "a toggle reports the ingredient's link id",
  );
});

void test("the navigation follows the host's emphasis rules", () => {
  assert.ok(view.includes("disabled={stepIndex === 0}"), "previous disables on the first step");
  assert.ok(
    view.includes("onNextStep && !isLastStep"),
    "next renders only when provided and not on the last step",
  );
  assert.ok(
    view.includes('variant={isLastStep ? "primary" : "secondary"}'),
    "done carries the primary treatment on the last step",
  );
  const props = typeBlock(
    readTypes(viewPath),
    "export type RecipeIngredientLinkingViewProps = ",
  );
  for (const prop of [
    "stepIndex: number",
    "stepCount: number",
    "stepBody: string",
    "ingredients: RecipeIngredientLinkOption[]",
    "onToggleIngredient?: (ingredientId: string) => void",
    "onDone: () => void",
  ]) {
    assert.ok(props.includes(prop), `the props contract carries ${prop}`);
  }
});

void test("the walk-through stays internal and RecipeFormPage renders it from its data prop", () => {
  assert.ok(viewsIndex.includes("RecipeIngredientLinkingView"), "the views barrel exports the walk-through view");
  assert.ok(page.includes("RecipeIngredientLinkingView"), "the form page renders the walk-through view");
  assert.ok(page.includes("ingredientLinking?:"), "the page takes the ingredientLinking data prop");
});
