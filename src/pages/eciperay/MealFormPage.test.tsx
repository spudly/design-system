/**
 * Tests for MealFormPage (#1032 tranche 9): the meal form's
 * view layer — its heading falls back to "Meal" while the
 * title is empty, the picker's result rows carry the page's
 * own servings detail, the ingredients section renders only
 * on the host's two-callback opt-in, the submit rule (title
 * plus a recipe or a named ingredient, never while saving)
 * shows in the Save button's disabled state, and `loading`
 * swaps the whole form for its at-rest skeleton. The
 * element-tree contract (picker/stepper props and callback
 * wiring) is pinned by test/mealPages.test.ts; these are the
 * rendered-output pins.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import { readCode, readRepoFile } from "../../../test/sourceRead.js";
import {
  buttonAttrs,
  loadExtendedVoiceRuntime,
  renderSsr,
  renderedHeadings,
  type VoiceComponentRuntime,
} from "../../../test/ssrRuntime.js";

const code = readCode("src/pages/eciperay/MealFormPage.tsx");

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = VoiceComponentRuntime<{ MealFormPage: TestComponent }>;

const loadRuntime = (() => {
  let runtimePromise: Promise<Runtime> | undefined;
  return () => {
    runtimePromise ??= loadExtendedVoiceRuntime(async () => {
      const pageModule = (await import("../../../dist/pages/eciperay/MealFormPage.js")) as Record<
        string,
        unknown
      >;
      return { MealFormPage: pageModule.MealFormPage as TestComponent };
    });
    return runtimePromise;
  };
})();

async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true, unescapeApostrophes: true });
}

const noop = () => null;

function formProps(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    title: "Taco Night Sentinel",
    onTitleChange: noop,
    notes: "Notes sentinel text",
    onNotesChange: noop,
    searchText: "",
    onSearchTextChange: noop,
    searchResults: [],
    selectedRecipes: [],
    servingsByRecipeId: {},
    onSelectRecipe: noop,
    onRemoveRecipe: noop,
    onServingsChange: noop,
    onSubmit: noop,
    ...overrides,
  };
}

const soloRecipe = { id: "solo", label: "Solo Recipe Sentinel", servings: 4 };

void test("MealFormPage is exported from its built module with its props type", async () => {
  const { MealFormPage } = await loadRuntime();
  assert.equal(typeof MealFormPage, "function", "MealFormPage must be exported");
  const types = readRepoFile("dist/pages/eciperay/MealFormPage.d.ts");
  assert.match(types, /type MealFormPageProps/, "the props type ships in the built module");
  assert.match(types, /servingsToEatByRecipeId\?:/, "the eat overrides stay optional (#659)");
  assert.match(types, /onAddIngredient\?:/, "the ingredients opt-in stays optional (#440)");
});

void test("the heading fallback and the picker composition are the page's own (source)", () => {
  assert.match(code, /title\.trim\(\) \? title : "Meal"/, "an empty title heads the form as Meal");
  assert.match(
    code,
    /detail: `\$\{recipe\.servings\} servings`/,
    "result rows carry the recipe's own servings as their detail",
  );
  assert.match(code, /noResultsMessage="No recipes found\."/, "the page names its empty search");
  assert.match(
    code,
    /onAddIngredient && onIngredientChange \? \(/,
    "the ingredients section needs both opt-in callbacks",
  );
});

void describe("MealFormPage SSR", () => {
  void test("the heading is the title value; the fields carry their values", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(<MealFormPage {...formProps()} />);
    assert.deepEqual(
      renderedHeadings(html).map((heading) => heading.text),
      ["Taco Night Sentinel"],
      "the form's one heading is its title",
    );
    assert.ok(html.includes('value="Taco Night Sentinel"'), "the Title field holds the title");
    assert.ok(html.includes("Notes sentinel text"), "the notes area holds the notes");
    assert.ok(html.includes("Recipes"), "the picker group renders its label");
  });

  void test("an empty title heads the form as Meal", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(<MealFormPage {...formProps({ title: "   " })} />);
    assert.deepEqual(
      renderedHeadings(html).map((heading) => heading.text),
      ["Meal"],
      "a blank title falls back to the Meal heading",
    );
  });

  void test("search results render with the page-composed servings detail; the selection renders as a removable chip", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealFormPage
        {...formProps({
          searchText: "pep",
          searchResults: [{ id: "pep", label: "Pepper Soup Sentinel", servings: 6 }],
          selectedRecipes: [soloRecipe],
        })}
      />,
    );
    assert.ok(html.includes("Pepper Soup Sentinel"), "the result row renders");
    assert.ok(html.includes("6 servings"), "the result detail is the recipe's servings");
    assert.ok(
      html.includes('aria-label="Remove Solo Recipe Sentinel"'),
      "the selected recipe's chip carries its remove control",
    );
  });

  void test("per-recipe steppers render in selection order with cook before eat", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealFormPage
        {...formProps({
          selectedRecipes: [
            soloRecipe,
            { id: "duo", label: "Duo Recipe Sentinel", servings: 2 },
          ],
        })}
      />,
    );
    const markers = [
      "Servings to cook · Solo Recipe Sentinel",
      "Servings to eat · Solo Recipe Sentinel",
      "Servings to cook · Duo Recipe Sentinel",
      "Servings to eat · Duo Recipe Sentinel",
    ];
    const positions = markers.map((marker) => html.indexOf(marker));
    assert.ok(positions.every((at) => at !== -1), "both steppers render per selected recipe");
    assert.deepEqual(
      positions,
      [...positions].sort((a, b) => a - b),
      "steppers follow selection order, cook before eat within a recipe",
    );
  });

  void test("the submit rule: Save meal disables without a selection, and while saving", async () => {
    const { MealFormPage } = await loadRuntime();
    const bare = await renderToHtml(<MealFormPage {...formProps()} />);
    assert.ok(
      buttonAttrs(bare, "Save meal").includes('aria-disabled="true"'),
      "no selected recipe disables Save meal",
    );
    const ready = await renderToHtml(
      <MealFormPage {...formProps({ selectedRecipes: [soloRecipe] })} />,
    );
    assert.ok(
      !buttonAttrs(ready, "Save meal").includes('aria-disabled="true"'),
      "a title plus a selected recipe enables Save meal",
    );
    const saving = await renderToHtml(
      <MealFormPage {...formProps({ selectedRecipes: [soloRecipe], isSaving: true })} />,
    );
    assert.ok(
      buttonAttrs(saving, "Save meal").includes('aria-disabled="true"'),
      "a save in flight disables Save meal",
    );
    const untitled = await renderToHtml(
      <MealFormPage {...formProps({ title: "", selectedRecipes: [soloRecipe] })} />,
    );
    assert.ok(
      buttonAttrs(untitled, "Save meal").includes('aria-disabled="true"'),
      "a selection without a title still disables Save meal",
    );
  });

  void test("the ingredients section renders only on the full opt-in, with its entries' fields", async () => {
    const { MealFormPage } = await loadRuntime();
    const closed = await renderToHtml(<MealFormPage {...formProps()} />);
    assert.ok(!closed.includes("Add ingredient"), "no opt-in, no ingredients section");
    const halfOpen = await renderToHtml(
      <MealFormPage {...formProps({ onAddIngredient: noop })} />,
    );
    assert.ok(!halfOpen.includes("Add ingredient"), "add alone does not open the section");
    const open = await renderToHtml(
      <MealFormPage
        {...formProps({
          onAddIngredient: noop,
          onIngredientChange: noop,
          onRemoveIngredient: noop,
          ingredients: [
            {
              id: "ing-1",
              name: "Flour Sentinel",
              quantity: "1/2",
              unit: "cups",
              servings: "4",
              servingsToEat: "",
            },
          ],
        })}
      />,
    );
    assert.ok(open.includes("Ingredients"), "the section renders its group label");
    assert.ok(open.includes("Flour Sentinel — Quantity"), "the entry's fields are name-scoped");
    assert.ok(open.includes('value="1/2"'), "the quantity field holds its free-text value");
    assert.ok(open.includes('value="cups"'), "the unit field holds its free-text value");
    assert.ok(open.includes("Add ingredient"), "the add action renders");
    assert.ok(open.includes("Remove ingredient"), "the entry's remove action renders");
  });

  void test("a named direct ingredient alone makes the meal submittable; a blank one does not", async () => {
    const { MealFormPage } = await loadRuntime();
    const base = { onAddIngredient: noop, onIngredientChange: noop };
    const named = await renderToHtml(
      <MealFormPage
        {...formProps({
          ...base,
          ingredients: [
            { id: "i1", name: "Rice Sentinel", quantity: "", unit: "", servings: "", servingsToEat: "" },
          ],
        })}
      />,
    );
    assert.ok(
      !buttonAttrs(named, "Save meal").includes('aria-disabled="true"'),
      "a named ingredient satisfies the submit rule without a recipe (#440)",
    );
    const blank = await renderToHtml(
      <MealFormPage
        {...formProps({
          ...base,
          ingredients: [
            { id: "i1", name: "  ", quantity: "", unit: "", servings: "", servingsToEat: "" },
          ],
        })}
      />,
    );
    assert.ok(
      buttonAttrs(blank, "Save meal").includes('aria-disabled="true"'),
      "a blank ingredient entry does not satisfy the submit rule",
    );
  });

  void test("an unnamed ingredient entry heads itself by position", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealFormPage
        {...formProps({
          onAddIngredient: noop,
          onIngredientChange: noop,
          ingredients: [
            { id: "i1", name: "", quantity: "", unit: "", servings: "", servingsToEat: "" },
          ],
        })}
      />,
    );
    assert.ok(html.includes("Ingredient 1"), "the entry falls back to its positional label");
    assert.ok(
      html.includes("Ingredient 1 — Servings to eat"),
      "the entry's fields scope to the positional label",
    );
  });

  void test("loading renders the skeleton shape and no controls", async () => {
    const { MealFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealFormPage {...formProps({ loading: true, selectedRecipes: [soloRecipe] })} />,
    );
    assert.ok(html.includes("SkeletonBone"), "the loading form renders bones");
    assert.ok(!html.includes("<input"), "no fields render while loading");
    assert.ok(!html.includes("Save meal"), "no submit button renders while loading");
    assert.ok(!html.includes("Solo Recipe Sentinel"), "no selection renders while loading");
  });
});
