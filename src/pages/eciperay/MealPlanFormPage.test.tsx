/**
 * Tests for MealPlanFormPage (#1032 tranche 9): the meal plan
 * form's view layer — its heading falls back to "Meal plan",
 * the picker's labels carry the page-composed kind prefixes,
 * a selected meal gets only a quantity stepper while a
 * selected recipe gets quantity plus the cook/eat servings
 * pair, the per-entry Day field renders only when the host
 * supplies `onDayChange`, details-only mode (no entry props)
 * drops the entries section and its submit clause, and
 * `loading` swaps the form for its skeleton. The element-tree
 * contract is pinned by test/mealPages.test.ts and the date
 * inputs by test/mealPlanDateFields.test.tsx; these are the
 * rendered-output pins for this module's own branches.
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

const code = readCode("src/pages/eciperay/MealPlanFormPage.tsx");

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = VoiceComponentRuntime<{ MealPlanFormPage: TestComponent }>;

const loadRuntime = (() => {
  let runtimePromise: Promise<Runtime> | undefined;
  return () => {
    runtimePromise ??= loadExtendedVoiceRuntime(async () => {
      const pageModule = (await import(
        "../../../dist/pages/eciperay/MealPlanFormPage.js"
      )) as Record<string, unknown>;
      return { MealPlanFormPage: pageModule.MealPlanFormPage as TestComponent };
    });
    return runtimePromise;
  };
})();

async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true, unescapeApostrophes: true });
}

const noop = () => null;

function planProps(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    title: "October Plan Sentinel",
    onTitleChange: noop,
    notes: "",
    onNotesChange: noop,
    startsOn: "2026-11-02",
    onStartsOnChange: noop,
    endsOn: "2026-11-09",
    onEndsOnChange: noop,
    searchText: "",
    onSearchTextChange: noop,
    searchResults: [],
    selectedEntries: [],
    quantityByKey: {},
    servingsByRecipeId: {},
    onSelectEntry: noop,
    onRemoveEntry: noop,
    onQuantityChange: noop,
    onRecipeServingsChange: noop,
    onSubmit: noop,
    ...overrides,
  };
}

const mealEntry = { key: "meal:m1", kind: "meal", title: "Meal Entry Sentinel" };
const recipeEntry = {
  key: "recipe:r1",
  kind: "recipe",
  title: "Recipe Entry Sentinel",
  recipeId: "r1",
  servings: 4,
};

function dateInputs(html: string): string[] {
  return (html.match(/<input[^>]*>/g) ?? []).filter((tag) => tag.includes('type="date"'));
}

void test("MealPlanFormPage is exported from its built module with its props type", async () => {
  const { MealPlanFormPage } = await loadRuntime();
  assert.equal(typeof MealPlanFormPage, "function", "MealPlanFormPage must be exported");
  const types = readRepoFile("dist/pages/eciperay/MealPlanFormPage.d.ts");
  assert.match(types, /type MealPlanFormPageProps/, "the props type ships in the built module");
  assert.match(types, /onSelectEntry\?:/, "the entries section marker stays optional (#646)");
  assert.match(types, /onDayChange\?:/, "the day control stays optional (#673)");
});

void test("the kind prefix, the details-only marker, and the day gate are the page's own (source)", () => {
  assert.match(
    code,
    /entry\.kind === "meal" \? "Meal" : "Recipe"/,
    "entry labels compose their kind prefix here",
  );
  assert.match(
    code,
    /const showEntries = onSelectEntry !== undefined;/,
    "onSelectEntry's presence alone switches the entries section",
  );
  assert.match(code, /const dayField = onDayChange \? \(/, "day fields wait for onDayChange");
  assert.match(code, /title\.trim\(\) \? title : "Meal plan"/, "the heading fallback is Meal plan");
});

void describe("MealPlanFormPage SSR", () => {
  void test("the heading is the title value, falling back to Meal plan", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const titled = await renderToHtml(<MealPlanFormPage {...planProps()} />);
    assert.deepEqual(
      renderedHeadings(titled).map((heading) => heading.text),
      ["October Plan Sentinel"],
      "the form's one heading is its title",
    );
    const blank = await renderToHtml(<MealPlanFormPage {...planProps({ title: "" })} />);
    assert.deepEqual(
      renderedHeadings(blank).map((heading) => heading.text),
      ["Meal plan"],
      "a blank title falls back to the Meal plan heading",
    );
  });

  void test("picker results carry kind prefixes; only servings-bearing results carry the detail", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealPlanFormPage
        {...planProps({ searchText: "entry", searchResults: [mealEntry, recipeEntry] })}
      />,
    );
    assert.ok(html.includes("Meal · Meal Entry Sentinel"), "meal results are Meal-prefixed");
    assert.ok(html.includes("Recipe · Recipe Entry Sentinel"), "recipe results are Recipe-prefixed");
    assert.ok(html.includes("4 servings"), "the recipe result carries its servings detail");
  });

  void test("a selected meal gets quantity only; a selected recipe gets the servings pair too", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealPlanFormPage {...planProps({ selectedEntries: [mealEntry, recipeEntry] })} />,
    );
    assert.ok(html.includes("Quantity · Meal Entry Sentinel"), "the meal's quantity stepper");
    assert.ok(
      !html.includes("Servings to cook · Meal Entry Sentinel"),
      "a meal entry has no servings steppers",
    );
    assert.ok(html.includes("Quantity · Recipe Entry Sentinel"), "the recipe's quantity stepper");
    assert.ok(
      html.includes("Servings to cook · Recipe Entry Sentinel"),
      "the recipe's cook stepper renders",
    );
    assert.ok(
      html.includes("Servings to eat · Recipe Entry Sentinel"),
      "the recipe's eat stepper renders",
    );
  });

  void test("the Day field renders per entry only with onDayChange, carrying the entry's day", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const withDays = await renderToHtml(
      <MealPlanFormPage
        {...planProps({
          selectedEntries: [mealEntry, recipeEntry],
          dayByKey: { "recipe:r1": "2026-11-05" },
          onDayChange: noop,
        })}
      />,
    );
    const inputs = dateInputs(withDays);
    assert.equal(inputs.length, 4, "starts on, ends on, and one day field per selected entry");
    assert.ok(
      inputs.some((tag) => tag.includes('value="2026-11-05"')),
      "the recipe entry's day field carries its set day",
    );
    assert.ok(withDays.includes("Day · Meal Entry Sentinel"), "meal entries get a day field too");
    const withoutDays = await renderToHtml(
      <MealPlanFormPage {...planProps({ selectedEntries: [mealEntry, recipeEntry] })} />,
    );
    assert.equal(dateInputs(withoutDays).length, 2, "no onDayChange, no per-entry day fields");
    assert.ok(!withoutDays.includes("Day ·"), "no day labels render without the handler");
  });

  void test("details-only mode: no entries section, and the title alone enables Save plan", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const detailsOnly = planProps();
    delete detailsOnly.onSelectEntry;
    const html = await renderToHtml(<MealPlanFormPage {...detailsOnly} />);
    assert.ok(!html.includes("Meals & recipes"), "the picker section does not render");
    assert.ok(!html.includes("Quantity ·"), "no entry steppers render");
    assert.ok(
      !buttonAttrs(html, "Save plan").includes('aria-disabled="true"'),
      "a title alone enables Save plan in details-only mode (#646)",
    );
    const untitled = await renderToHtml(
      <MealPlanFormPage {...{ ...detailsOnly, title: " " }} />,
    );
    assert.ok(
      buttonAttrs(untitled, "Save plan").includes('aria-disabled="true"'),
      "details-only mode still requires a title",
    );
  });

  void test("entries mode: Save plan needs a selection, and disables while saving", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const empty = await renderToHtml(<MealPlanFormPage {...planProps()} />);
    assert.ok(
      buttonAttrs(empty, "Save plan").includes('aria-disabled="true"'),
      "entries mode with no selection disables Save plan",
    );
    const ready = await renderToHtml(
      <MealPlanFormPage {...planProps({ selectedEntries: [mealEntry] })} />,
    );
    assert.ok(
      !buttonAttrs(ready, "Save plan").includes('aria-disabled="true"'),
      "a title plus a selected entry enables Save plan",
    );
    const saving = await renderToHtml(
      <MealPlanFormPage {...planProps({ selectedEntries: [mealEntry], isSaving: true })} />,
    );
    assert.ok(
      buttonAttrs(saving, "Save plan").includes('aria-disabled="true"'),
      "a save in flight disables Save plan",
    );
  });

  void test("loading renders the skeleton shape and no controls", async () => {
    const { MealPlanFormPage } = await loadRuntime();
    const html = await renderToHtml(<MealPlanFormPage {...planProps({ loading: true })} />);
    assert.ok(html.includes("SkeletonBone"), "the loading form renders bones");
    assert.ok(!html.includes("<input"), "no fields render while loading");
    assert.ok(!html.includes("Save plan"), "no submit button renders while loading");
    assert.ok(!html.includes("October Plan Sentinel"), "no title renders while loading");
  });
});
