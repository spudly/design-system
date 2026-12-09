/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract tests for the B3b meals / meal-planning / shopping
 * pages (design-system #125): MealFormPage, MealPlanFormPage,
 * ShoppingListPage, MealCookingModePage, MealDetailPage, and
 * MealsHubPage — the split view halves of Eciperay's meals
 * cluster views (B2 audit: page views to the DS; queries,
 * mutations, navigation, and form/check-off/step state stay
 * app-side).
 *
 * Converted from source scans to runtime checks in #981: the
 * pages are called against the built output and the element
 * trees they return are inspected — the props they hand to
 * the DS controls they compose ARE the controlled-view
 * contract, and the closures in those props are invoked to
 * observe what they report. MealFormPage and
 * MealPlanFormPage call `useLoadingScope` (a `useContext`)
 * at their top level, so they cannot be bare-called outside
 * a React render; they are captured through a real render
 * instead — a probe component rendered by ReactDOMServer
 * inside the LoadingScope provider invokes the page and
 * returns null, so the page's own element tree is captured
 * unrendered (see `capturePageTree`). Every assertion on
 * those pages keeps its original form: the same props are
 * read off the same element tree and the same closures are
 * invoked. The contracts pinned here:
 * 1. All six pages are exported from the built pages barrel
 *    and their own built modules.
 * 2. The form pages are controlled per-field (value +
 *    change callback), pick entries through the DS
 *    AutocompletePicker search contract (#383: search text
 *    out, results/isSearching in, select/remove intents out,
 *    selected view-models in separately from the results),
 *    render per-selected quantity/servings steppers floored
 *    at 1 (#362), and submit as a bare `onSubmit` intent.
 * 3. The servings-to-eat controls (#659) render alongside
 *    servings-to-cook with their own callback, and their
 *    fallback is only the recipe's own servings — never the
 *    cook map (the host's follow-cook logic is not baked in).
 * 4. ShoppingListPage's check-off is controlled per line
 *    (`isChecked` in, `onToggleLine` out through the row's
 *    toggle closure), its rows carry real checkbox semantics
 *    (never the app's ☑/☐ text glyphs — asserted on the SSR
 *    output), and quantities cross pre-composed
 *    (`quantityLabel`, rendered in the row's detail).
 * 5. MealCookingModePage's progression is controlled
 *    (`stepIndex` in; prev/next/done out through the shared
 *    StepNavControls), its bounds follow the DS PrevNextNav
 *    convention (back omitted on the first step), and its
 *    header numbers steps by their combined position, not
 *    the per-recipe stepNumber (eciperay#324).
 * 6. MealDetailPage and MealsHubPage take pre-composed
 *    subtitles; the hub renders the plans list (the former
 *    MealPlansPage, inlined at its #1145 removal) for its
 *    plans tab and reports the tab switch as an intent.
 * 7. MealDetailPage's direct ingredients render as plain
 *    MarkableRows in their own section — no href, no press
 *    (#440); MealFormPage's direct ingredients are
 *    controlled entries whose presence makes a meal
 *    submittable without a recipe.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The "no own state / no app or react-native imports / no
 *   fetching" source scans: state ownership and import shape
 *   are enforced by the TypeScript build and the repo's lint
 *   rules; the controlled contract they protected is pinned
 *   by the element-tree assertions above.
 * - The stories-coverage scan: story coverage is not
 *   runtime-observable; parity is covered by
 *   Chromatic/Storybook. The fixture-data pins that rode
 *   with it (the cooking fixture's restarting stepNumber
 *   sequence, the forms' blank/divergent eat values) are
 *   pinned below against the built fixtures module instead.
 * - MealCookingModePage's no-lineHeight pin: pinned at the
 *   token / font-config level by
 *   test/glyphLineHeight.test.ts.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "./internalDist.js";
import { loadSsrCore, renderSsr } from "./ssrRuntime.js";
import { findAllByType } from "./elementTree.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type TestElement = { type: unknown; props: Record<string, unknown> };
type PageFn = (props: Record<string, unknown>) => TestElement;

type Runtime = {
  dist: Record<string, unknown>;
  fixtures: Record<string, Record<string, unknown>>;
  pages: Record<string, PageFn>;
  StepNavControls: PageFn;
  MealsHubPlansSection: PageFn;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const dist: Record<string, unknown> = await loadInternalDist();
    const fixtures: Record<string, Record<string, unknown>> = {};
    for (const fixtureName of [
      "mealFormFixture",
      "mealPlanFormFixture",
      "shoppingListFixture",
      "mealCookingFixture",
      "mealDetailFixture",
      "mealsHubFixture",
    ]) {
      const fixtureModule = (await import(
        `../dist/pages/shared/fixtures/${fixtureName}.js`
      )) as Record<string, Record<string, unknown>>;
      fixtures[fixtureName] = fixtureModule[fixtureName];
    }
    const pages: Record<string, PageFn> = {};
    for (const name of [
      "MealFormPage",
      "MealPlanFormPage",
      "ShoppingListPage",
      "MealCookingModePage",
      "MealDetailPage",
      "MealsHubPage",
    ]) {
      const module = (await import(`../dist/pages/eciperay/${name}.js`)) as Record<string, unknown>;
      pages[name] = module[name] as PageFn;
    }
    const stepNav = (await import("../dist/pages/shared/StepNavControls.js")) as Record<
      string,
      unknown
    >;
    const plansSection = (await import(
      "../dist/pages/eciperay/MealsHubPlansSection.js"
    )) as Record<string, unknown>;
    return {
      dist,
      fixtures,
      pages,
      StepNavControls: stepNav.StepNavControls as PageFn,
      MealsHubPlansSection: plansSection.MealsHubPlansSection as PageFn,
    };
  })();
  return runtimePromise;
}

type ProbeRuntime = {
  createElement: (
    type: unknown,
    props: Record<string, unknown> | null,
    ...children: unknown[]
  ) => unknown;
  renderToString: (element: unknown) => string;
  LoadingScope: unknown;
};

let probePromise: Promise<ProbeRuntime> | undefined;
function loadProbeRuntime(): Promise<ProbeRuntime> {
  probePromise ??= (async () => {
    const core = await loadSsrCore();
    const loadingScopeModule = (await import("../dist/contexts/LoadingScope.js")) as Record<
      string,
      unknown
    >;
    return {
      createElement: core.h as ProbeRuntime["createElement"],
      renderToString: core.renderToString as ProbeRuntime["renderToString"],
      LoadingScope: loadingScopeModule.LoadingScope,
    };
  })();
  return probePromise;
}

/**
 * Capture the element tree a hook-using page returns, through
 * a real React render. MealFormPage and MealPlanFormPage call
 * `useLoadingScope` — a `useContext` over the LoadingScope
 * context — at their top level, so bare-calling them throws
 * (`Cannot read properties of null (reading 'useContext')`:
 * no dispatcher is active outside a render). The probe
 * component below is rendered by ReactDOMServer inside the
 * LoadingScope provider (inactive, the context's default —
 * the page's own `loading` prop still overrides through
 * `useLoadingScope(loading)`), invokes the page in its body
 * so the page's hooks run under the server dispatcher's
 * active render, and returns null: the tree the page returns
 * is captured before any child component renders, so its
 * props and closures stay inspectable and invocable exactly
 * as the bare calls intended. Pages that use no hooks keep
 * being bare-called.
 */
async function capturePageTree(page: PageFn, props: Record<string, unknown>): Promise<TestElement> {
  const { createElement, renderToString, LoadingScope } = await loadProbeRuntime();
  let captured: TestElement | undefined;
  function Probe(): null {
    captured = page(props);
    return null;
  }
  renderToString(createElement(LoadingScope, { active: false }, createElement(Probe, null)));
  if (captured === undefined) {
    throw new Error("the probe render did not capture a tree from the page");
  }
  return expandLocalComponents(captured) as TestElement;
}

// The #1035 lint burn-down extracted two hook-free local
// components out of the form pages (MealFormPage's
// MealIngredientEntry, MealPlanFormPage's
// SelectedEntryControls) to satisfy max-lines-per-function.
// The captured tree holds those components unrendered, so
// expand them in place before walking: the subtrees they
// return carry the same controls and props the inline JSX
// did, which is what the assertions below inspect.
const EXPANDABLE_LOCAL_COMPONENTS = new Set(["MealIngredientEntry", "SelectedEntryControls"]);
function expandLocalComponents(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(expandLocalComponents);
  if (node === null || typeof node !== "object") return node;
  const element = node as TestElement;
  if (!("type" in element) || !("props" in element)) return node;
  const { type } = element;
  if (typeof type === "function" && EXPANDABLE_LOCAL_COMPONENTS.has(type.name)) {
    return expandLocalComponents((type as PageFn)(element.props));
  }
  return {
    ...element,
    props: { ...element.props, children: expandLocalComponents(element.props.children) },
  };
}

const noop = () => {
  /* noop */
};

void test("all six B3b pages are exported from the built pages barrel and their modules", async () => {
  const { pages } = await loadRuntime();
  const barrel = readFileSync(join(root, "dist", "pages", "index.d.ts"), "utf8");
  for (const name of [
    "MealFormPage",
    "MealPlanFormPage",
    "ShoppingListPage",
    "MealCookingModePage",
    "MealDetailPage",
    "MealsHubPage",
  ]) {
    assert.equal(typeof pages[name], "function", `${name} must be exported from its built module`);
    assert.match(
      barrel,
      new RegExp(String.raw`\b${name}\b`),
      `${name} must be in the built barrel`,
    );
  }
});

function mealFormProps(overrides: Record<string, unknown> = {}) {
  return {
    title: "Sunday Chicken Dinner",
    onTitleChange: noop,
    notes: "",
    onNotesChange: noop,
    searchText: "peppers",
    onSearchTextChange: noop,
    searchResults: [] as unknown[],
    selectedRecipes: [] as unknown[],
    servingsByRecipeId: {} as Record<string, number>,
    onSelectRecipe: noop,
    onRemoveRecipe: noop,
    onServingsChange: noop,
    onSubmit: noop,
    ...overrides,
  };
}

void test("MealFormPage is controlled per field and picks through the AutocompletePicker contract (#383)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealFormFixture;
  const selected: string[] = [];
  const removed: string[] = [];
  const tree = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      searchResults: fixture.recipeOptions,
      selectedRecipes: fixture.selectedRecipes,
      servingsByRecipeId: fixture.servingsByRecipeId,
      servingsToEatByRecipeId: fixture.servingsToEatByRecipeId,
      onSelectRecipe: (id: string) => selected.push(id),
      onRemoveRecipe: (id: string) => removed.push(id),
    }),
  );
  const pickers = findAllByType(tree, dist.AutocompletePicker);
  assert.equal(pickers.length, 1, "MealFormPage renders the AutocompletePicker");
  const picker = pickers[0];
  assert.equal(picker.props.searchText, "peppers", "the search text crosses out");
  assert.deepEqual(
    picker.props.searchResults,
    [
      { id: "tuscan-chicken", label: "Creamy Tuscan Garlic Chicken", detail: "4 servings" },
      { id: "stuffed-peppers", label: "Classic Stuffed Peppers", detail: "6 servings" },
      { id: "arroz-con-pollo", label: "Arroz con Pollo", detail: "8 servings" },
      { id: "fudgy-brownies", label: "Fudgy Brownies", detail: "12 servings" },
    ],
    "the host's search results cross in, mapped to picker results",
  );
  assert.deepEqual(
    picker.props.selectedItems,
    [
      { id: "tuscan-chicken", label: "Creamy Tuscan Garlic Chicken" },
      { id: "fudgy-brownies", label: "Fudgy Brownies" },
    ],
    "selected view-models cross separately from the results (#383)",
  );
  (picker.props.onSelectResult as (id: string) => void)("stuffed-peppers");
  assert.deepEqual(selected, ["stuffed-peppers"], "selections report out by id");
  (picker.props.onRemoveSelectedItem as (id: string) => void)("tuscan-chicken");
  assert.deepEqual(removed, ["tuscan-chicken"], "removals report out by id");
  const submit = findAllByType(tree, dist.Button).find(
    (button) => button.props.accessibilityLabel === "Save meal",
  );
  assert.ok(submit, "the submit button renders");
  assert.equal(submit.props.onPress, noop, "submit is the bare onSubmit intent");
});

void test("MealFormPage servings-to-eat controls render alongside servings-to-cook (#659)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealFormFixture;
  const cookEdits: [string, number][] = [];
  const eatEdits: [string, number][] = [];
  const tree = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      selectedRecipes: fixture.selectedRecipes,
      servingsByRecipeId: fixture.servingsByRecipeId,
      servingsToEatByRecipeId: fixture.servingsToEatByRecipeId,
      onServingsChange: (id: string, value: number) => cookEdits.push([id, value]),
      onServingsToEatChange: (id: string, value: number) => eatEdits.push([id, value]),
    }),
  );
  const steppers = findAllByType(tree, dist.NumberStepper);
  const byLabel = new Map(steppers.map((stepper) => [stepper.props.label as string, stepper]));
  const tuscanCook = byLabel.get("Servings to cook · Creamy Tuscan Garlic Chicken");
  const tuscanEat = byLabel.get("Servings to eat · Creamy Tuscan Garlic Chicken");
  const brownieCook = byLabel.get("Servings to cook · Fudgy Brownies");
  const brownieEat = byLabel.get("Servings to eat · Fudgy Brownies");
  assert.ok(
    tuscanCook && tuscanEat && brownieCook && brownieEat,
    "both steppers render per recipe",
  );
  assert.equal(tuscanCook.props.value, 6, "cook value crosses from the cook map");
  assert.equal(tuscanEat.props.value, 6, "eat equal to cook (6 = 6) crosses from the eat map");
  assert.equal(brownieCook.props.value, 12, "cook value crosses from the cook map");
  assert.equal(
    brownieEat.props.value,
    4,
    "eat divergent from cook (4 of 12) crosses from the eat map",
  );
  (tuscanEat.props.onChange as (value: number) => void)(2);
  assert.deepEqual(eatEdits, [["tuscan-chicken", 2]], "eat edits report through the eat callback");
  (tuscanCook.props.onChange as (value: number) => void)(8);
  assert.deepEqual(
    cookEdits,
    [["tuscan-chicken", 8]],
    "cook edits report through the cook callback, independently of the eat callback",
  );
});

void test("MealFormPage's eat stepper falls back only to the recipe's own servings (#659)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealFormFixture;
  const tree = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      selectedRecipes: fixture.selectedRecipes,
      servingsByRecipeId: fixture.servingsByRecipeId,
    }),
  );
  const steppers = findAllByType(tree, dist.NumberStepper);
  const byLabel = new Map(steppers.map((stepper) => [stepper.props.label as string, stepper]));
  assert.equal(
    byLabel.get("Servings to eat · Creamy Tuscan Garlic Chicken")?.props.value,
    4,
    "with no eat map the eat stepper takes the recipe's own servings (4), not the cook map (6)",
  );
  assert.equal(
    byLabel.get("Servings to eat · Fudgy Brownies")?.props.value,
    12,
    "with no eat map the eat stepper takes the recipe's own servings",
  );
});

void test("MealFormPage ingredient servings-to-eat round-trips blank and divergent values (#659)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealFormFixture;
  const patches: [string, Record<string, string>][] = [];
  const tree = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      ingredients: fixture.ingredients,
      onAddIngredient: noop,
      onRemoveIngredient: noop,
      onIngredientChange: (id: string, patch: Record<string, string>) => patches.push([id, patch]),
    }),
  );
  const fields = findAllByType(tree, dist.TextField);
  const oliveEat = fields.find((field) => field.props.label === "Olive oil — Servings to eat");
  const parmesanEat = fields.find((field) => field.props.label === "Parmesan — Servings to eat");
  assert.ok(
    oliveEat && parmesanEat,
    "each entry renders a servings-to-eat field beside its servings field",
  );
  assert.equal(oliveEat.props.value, "6", "a set eat value crosses");
  assert.equal(parmesanEat.props.value, "", "a blank eat value crosses as blank");
  assert.equal(
    oliveEat.props.placeholder,
    "Servings to eat this entry covers",
    "the eat field carries its placeholder",
  );
  (parmesanEat.props.onChangeText as (value: string) => void)("3");
  assert.deepEqual(
    patches,
    [["ing-parmesan", { servingsToEat: "3" }]],
    "eat edits report through onIngredientChange with a servingsToEat patch",
  );
  // The built fixture keeps the blank and set cases side by side.
  const ingredients = fixture.ingredients as { servingsToEat: string }[];
  assert.deepEqual(
    ingredients.map((ingredient) => ingredient.servingsToEat),
    ["6", ""],
    "the meal fixture covers a set eat value and the blank eat case",
  );
});

void test("MealFormPage direct ingredients are controlled entries with an opt-in section (#440)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealFormFixture;
  const withHandlers = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      ingredients: fixture.ingredients,
      onAddIngredient: noop,
      onRemoveIngredient: noop,
      onIngredientChange: noop,
    }),
  );
  const buttons = findAllByType(withHandlers, dist.Button);
  const add = buttons.find((button) => button.props.accessibilityLabel === "Add ingredient");
  assert.ok(add, "the add control carries its accessible name");
  assert.equal(add.props.onPress, noop, "the add control reports the add intent");
  const remove = buttons.find((button) => button.props.accessibilityLabel === "Remove Olive oil");
  assert.ok(remove, "each entry's remove control carries an accessible name");

  const withoutHandlers = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({ ingredients: fixture.ingredients }),
  );
  assert.equal(
    findAllByType(withoutHandlers, dist.Button).filter(
      (button) => button.props.accessibilityLabel === "Add ingredient",
    ).length,
    0,
    "the editable section renders only when both its add and edit handlers are present",
  );

  // A meal of only direct ingredients is submittable once an entry
  // has a name; an empty draft does not count.
  const namedOnly = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      ingredients: fixture.ingredients,
      onAddIngredient: noop,
      onRemoveIngredient: noop,
      onIngredientChange: noop,
    }),
  );
  const saveNamed = findAllByType(namedOnly, dist.Button).find(
    (button) => button.props.accessibilityLabel === "Save meal",
  );
  assert.equal(
    saveNamed?.props.disabled,
    false,
    "a named direct ingredient makes the meal submittable",
  );
  const blankOnly = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      ingredients: [
        { id: "ing-blank", name: "  ", quantity: "", unit: "", servings: "", servingsToEat: "" },
      ],
      onAddIngredient: noop,
      onRemoveIngredient: noop,
      onIngredientChange: noop,
    }),
  );
  const saveBlank = findAllByType(blankOnly, dist.Button).find(
    (button) => button.props.accessibilityLabel === "Save meal",
  );
  assert.equal(
    saveBlank?.props.disabled,
    true,
    "an empty draft does not make the meal submittable",
  );
});

function mealPlanFormProps(overrides: Record<string, unknown> = {}) {
  return {
    title: "Week of October 19",
    onTitleChange: noop,
    notes: "",
    onNotesChange: noop,
    startsOn: "2026-10-19",
    onStartsOnChange: noop,
    endsOn: "2026-10-25",
    onEndsOnChange: noop,
    searchText: "taco",
    onSearchTextChange: noop,
    searchResults: [] as unknown[],
    selectedEntries: [] as unknown[],
    quantityByKey: {} as Record<string, number>,
    servingsByRecipeId: {} as Record<string, number>,
    onSelectEntry: noop,
    onRemoveEntry: noop,
    onQuantityChange: noop,
    onRecipeServingsChange: noop,
    onSubmit: noop,
    ...overrides,
  };
}

void test("MealPlanFormPage is controlled per field and picks through the AutocompletePicker contract (#383)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealPlanFormFixture;
  const selected: string[] = [];
  const tree = await capturePageTree(
    pages.MealPlanFormPage,
    mealPlanFormProps({
      searchResults: fixture.entryOptions,
      selectedEntries: fixture.selectedEntries,
      quantityByKey: fixture.quantityByKey,
      servingsByRecipeId: fixture.servingsByRecipeId,
      servingsToEatByRecipeId: fixture.servingsToEatByRecipeId,
      onSelectEntry: (key: string) => selected.push(key),
    }),
  );
  const pickers = findAllByType(tree, dist.AutocompletePicker);
  assert.equal(pickers.length, 1, "MealPlanFormPage renders the AutocompletePicker");
  assert.equal(pickers[0].props.searchText, "taco", "the search text crosses out");
  assert.deepEqual(
    (pickers[0].props.selectedItems as { id: string }[]).map((item) => item.id),
    ["meal:sunday-dinner", "recipe:tuscan-chicken", "recipe:stuffed-peppers"],
    "selected view-models cross separately from the results (#383)",
  );
  (pickers[0].props.onSelectResult as (id: string) => void)("meal:taco-night");
  assert.deepEqual(selected, ["meal:taco-night"], "selections report out by key");
});

void test("MealPlanFormPage servings-to-eat controls render alongside servings-to-cook (#659)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealPlanFormFixture;
  const cookEdits: [string, number][] = [];
  const eatEdits: [string, number][] = [];
  const tree = await capturePageTree(
    pages.MealPlanFormPage,
    mealPlanFormProps({
      selectedEntries: fixture.selectedEntries,
      quantityByKey: fixture.quantityByKey,
      servingsByRecipeId: fixture.servingsByRecipeId,
      servingsToEatByRecipeId: fixture.servingsToEatByRecipeId,
      onRecipeServingsChange: (id: string, value: number) => cookEdits.push([id, value]),
      onRecipeServingsToEatChange: (id: string, value: number) => eatEdits.push([id, value]),
    }),
  );
  const steppers = findAllByType(tree, dist.NumberStepper);
  const byLabel = new Map(steppers.map((stepper) => [stepper.props.label as string, stepper]));
  const tuscanEat = byLabel.get("Servings to eat · Creamy Tuscan Garlic Chicken");
  const peppersEat = byLabel.get("Servings to eat · Classic Stuffed Peppers");
  assert.ok(
    byLabel.has("Servings to cook · Creamy Tuscan Garlic Chicken"),
    "the cook stepper renders",
  );
  assert.ok(tuscanEat && peppersEat, "the eat steppers render alongside");
  assert.equal(tuscanEat.props.value, 6, "eat equal to cook (6 = 6) crosses from the eat map");
  assert.equal(
    peppersEat.props.value,
    3,
    "eat divergent from cook (3 of 6) crosses from the eat map",
  );
  (peppersEat.props.onChange as (value: number) => void)(5);
  assert.deepEqual(eatEdits, [["stuffed-peppers", 5]], "eat edits report through the eat callback");
  const tuscanCook = byLabel.get("Servings to cook · Creamy Tuscan Garlic Chicken");
  (tuscanCook?.props.onChange as (value: number) => void)(9);
  assert.deepEqual(
    cookEdits,
    [["tuscan-chicken", 9]],
    "cook edits report through the cook callback, independently of the eat callback",
  );

  const fallback = await capturePageTree(
    pages.MealPlanFormPage,
    mealPlanFormProps({
      selectedEntries: fixture.selectedEntries,
      quantityByKey: fixture.quantityByKey,
      servingsByRecipeId: fixture.servingsByRecipeId,
    }),
  );
  const fallbackSteppers = findAllByType(fallback, dist.NumberStepper);
  const fallbackByLabel = new Map(
    fallbackSteppers.map((stepper) => [stepper.props.label as string, stepper]),
  );
  assert.equal(
    fallbackByLabel.get("Servings to eat · Creamy Tuscan Garlic Chicken")?.props.value,
    4,
    "with no eat map the eat stepper takes the recipe's own servings (4), not the cook map (6)",
  );
});

void test("meal form steppers floor servings and quantity at 1 (#362)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const mealTree = await capturePageTree(
    pages.MealFormPage,
    mealFormProps({
      selectedRecipes: fixtures.mealFormFixture.selectedRecipes,
      servingsByRecipeId: fixtures.mealFormFixture.servingsByRecipeId,
    }),
  );
  const planTree = await capturePageTree(
    pages.MealPlanFormPage,
    mealPlanFormProps({
      selectedEntries: fixtures.mealPlanFormFixture.selectedEntries,
      quantityByKey: fixtures.mealPlanFormFixture.quantityByKey,
      servingsByRecipeId: fixtures.mealPlanFormFixture.servingsByRecipeId,
    }),
  );
  for (const [name, tree] of [
    ["MealFormPage", mealTree],
    ["MealPlanFormPage", planTree],
  ] as const) {
    const steppers = findAllByType(tree, dist.NumberStepper);
    assert.ok(steppers.length > 0, `${name} renders at least one NumberStepper`);
    for (const stepper of steppers) {
      assert.equal(
        stepper.props.min,
        1,
        `${name}: every NumberStepper floors at 1 so servings/quantity cannot reach 0`,
      );
    }
  }
});

void test("ShoppingListPage check-off is controlled per line with real checkbox semantics", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.shoppingListFixture;
  const toggled: string[] = [];
  const tree = pages.ShoppingListPage({
    lines: fixture.lines,
    onToggleLine: (key: string) => toggled.push(key),
  });
  const rows = findAllByType(tree, dist.CheckboxField);
  assert.equal(rows.length, 5, "one checkbox row per line");
  assert.deepEqual(
    rows.map((row) => row.props.label),
    ["Chicken breast", "Heavy cream", "Baby spinach", "Parmesan, grated", "Cocoa powder"],
    "row labels use each line's name",
  );
  assert.deepEqual(
    rows.map((row) => row.props.checked),
    [true, false, false, false, false],
    "row checked state uses each line's isChecked",
  );
  assert.equal(rows[0].props.detail, "2 lb", "quantities cross pre-composed as the row detail");
  (rows[1].props.onCheckedChange as () => void)();
  assert.deepEqual(toggled, ["heavy-cream"], "toggles report the line's key through onToggleLine");

  const { createElement } = await import("react");
  const html = await renderSsr(
    createElement(
      pages.ShoppingListPage as unknown as import("react").ComponentType<Record<string, unknown>>,
      {
        lines: fixture.lines,
        onToggleLine: noop,
      },
    ),
    { voice: true, stripStyle: true },
  );
  assert.ok(!html.includes("☑") && !html.includes("☐"), "the app's text glyphs must not cross");
  assert.ok(html.includes('role="checkbox"'), "rows carry real checkbox semantics");
});

void test("MealCookingModePage progression is controlled and bounded by the PrevNextNav convention", async () => {
  const { dist, fixtures, pages, StepNavControls } = await loadRuntime();
  const fixture = fixtures.mealCookingFixture;
  const tree = pages.MealCookingModePage({
    mealTitle: fixture.mealTitle,
    steps: fixture.steps,
    stepIndex: 3,
    onPrev: noop,
    onNext: noop,
    onDone: noop,
  });
  const navs = findAllByType(tree, StepNavControls);
  assert.equal(navs.length, 1, "the page renders the shared StepNavControls");
  assert.equal(navs[0].props.count, 4, "progress reports the combined step count");
  assert.equal(navs[0].props.activeIndex, 3, "progress reports the combined stepIndex");
  assert.equal(navs[0].props.onPrev, noop, "prev crosses as an intent");
  assert.equal(navs[0].props.onNext, noop, "next crosses as an intent");

  const first = StepNavControls({ count: 4, activeIndex: 0, onPrev: noop, onNext: noop });
  const firstNav = findAllByType(first, dist.PrevNextNav)[0];
  assert.ok(firstNav, "the nav renders");
  assert.equal(firstNav.props.onBack, undefined, "the back button is omitted on the first step");
  const dots = findAllByType(first, dist.StepDots)[0];
  assert.equal(dots.props.count, 4, "progress renders through the DS StepDots");
  assert.equal(dots.props.activeIndex, 0);
  const middle = StepNavControls({ count: 4, activeIndex: 2, onPrev: noop, onNext: noop });
  assert.equal(
    findAllByType(middle, dist.PrevNextNav)[0].props.onBack,
    noop,
    "the back button reports prev from the second step on",
  );
});

void test("MealCookingModePage header numbers steps by their combined position, not the per-recipe stepNumber (eciperay#324)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealCookingFixture;
  const steps = fixture.steps as { stepNumber: number }[];
  assert.deepEqual(
    steps.slice(0, 4).map((step) => step.stepNumber),
    [1, 2, 3, 1],
    "the cooking fixture keeps a combined sequence whose per-recipe stepNumber restarts",
  );
  const tree = pages.MealCookingModePage({
    mealTitle: fixture.mealTitle,
    steps: fixture.steps,
    stepIndex: 3,
    onPrev: noop,
    onNext: noop,
    onDone: noop,
  });
  const stepOverlay = findAllByType(tree, dist.StepOverlay);
  assert.equal(stepOverlay.length, 1, "the step overlay renders");
  assert.equal(
    stepOverlay[0].props.stepLabel,
    "Step 4 of 4 · Fudgy Brownies",
    "the step header reads the combined position: stepIndex + 1 of steps.length",
  );
});

void test("MealDetailPage members are view-models with pre-composed subtitles", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealDetailFixture;
  const tree = pages.MealDetailPage({
    title: fixture.title,
    notes: fixture.notes,
    nutritionLabel: fixture.nutritionLabel,
    members: fixture.members,
    ingredients: fixture.ingredients,
    cookHref: "/meals/sunday-dinner/cook",
    editHref: "/meals/sunday-dinner/edit",
  });
  const items = findAllByType(tree, dist.ListItem);
  assert.equal(items.length, 3, "one row per member");
  assert.deepEqual(
    items.map((item) => item.props.href),
    ["/recipes/tuscan-chicken", "/recipes/fudgy-brownies", "/recipes/arroz-con-pollo"],
    "each member row is a link carrying its href (#248)",
  );
  assert.equal(
    items[0].props.subtitle,
    "6 servings · 640 cal · 42g protein · satiety 74",
    "member subtitles cross pre-composed",
  );
  assert.equal(items[2].props.titleSuffix, " (unavailable)", "the unavailable suffix renders");
  assert.equal(items[2].props.isDisabled, true, "the unavailable member renders disabled");
  const buttons = findAllByType(tree, dist.Button);
  assert.deepEqual(
    buttons.map((button) => button.props.href),
    ["/meals/sunday-dinner/cook", "/meals/sunday-dinner/edit"],
    "Cook and Edit navigate by href, not press callbacks (#248)",
  );
  const types = readFileSync(
    join(root, "dist", "pages", "eciperay", "MealDetailPage.d.ts"),
    "utf8",
  );
  assert.match(types, /cookHref: string/);
  assert.match(types, /editHref: string/);
  assert.doesNotMatch(types, /onCook|onEdit|onRecipePress/, "no press callbacks remain (#248)");
});

void test("MealDetailPage direct ingredients render as plain rows in their own section (#440)", async () => {
  const { dist, fixtures, pages } = await loadRuntime();
  const fixture = fixtures.mealDetailFixture;
  const tree = pages.MealDetailPage({
    title: fixture.title,
    members: fixture.members,
    ingredients: fixture.ingredients,
    cookHref: "/cook",
    editHref: "/edit",
  });
  const sections = findAllByType(tree, dist.SectionCard);
  assert.deepEqual(
    sections.map((section) => section.props.title),
    ["Recipes", "Ingredients"],
    "direct ingredients render in an Ingredients section after Recipes",
  );
  const rows = findAllByType(tree, dist.MarkableRow);
  assert.equal(rows.length, 2, "one plain row per direct ingredient");
  assert.deepEqual(
    rows.map((row) => row.props.label),
    ["Olive oil", "Parmesan"],
    "ingredient rows carry their names",
  );
  for (const row of rows) {
    assert.equal(row.props.href, undefined, "ingredient rows carry no href");
    assert.equal(row.props.onPress, undefined, "ingredient rows carry no press callback");
  }
  const noIngredients = pages.MealDetailPage({
    title: fixture.title,
    members: fixture.members,
    ingredients: [],
    cookHref: "/cook",
    editHref: "/edit",
  });
  assert.deepEqual(
    findAllByType(noIngredients, dist.SectionCard).map((section) => section.props.title),
    ["Recipes"],
    "the section is omitted when there are no direct ingredients",
  );
});

void test("MealsHubPage renders the plans list for the plans tab and reports the tab intent", async () => {
  const { dist, fixtures, pages, MealsHubPlansSection } = await loadRuntime();
  const fixture = fixtures.mealsHubFixture;
  const deletedPlans: string[] = [];
  const base = {
    meals: fixture.meals,
    plans: fixture.plans,
    loading: false,
    createMealHref: "/meals/new",
    createPlanHref: "/meal-plans/new",
    onDeleteMeal: noop,
    onDeletePlan: (planId: string) => deletedPlans.push(planId),
    onSelectTab: noop,
  };
  const hubPlansTree = pages.MealsHubPage({ ...base, activeTab: "plans" });
  // The plans list is composed through MealsHubPlansSection
  // (#1145: split out of MealsHubPage for the max-lines limit),
  // which a bare page call leaves as an unexpanded element —
  // expand it with the props the hub handed it so the list's own
  // element tree is what gets inspected.
  const sectionElements = findAllByType(hubPlansTree, MealsHubPlansSection);
  assert.equal(sectionElements.length, 1, "the plans tab composes the plans section (#1145)");
  const plansTree = MealsHubPlansSection(sectionElements[0].props);
  const planRows = findAllByType(plansTree, dist.CardRow);
  assert.equal(planRows.length, 2, "the plans tab renders one CardRow per plan (#1145)");
  assert.deepEqual(
    planRows.map((row) => row.props.title),
    ["Week of October 19", "Week of October 26"],
    "the plans cross as MealPlansPageItem rows",
  );
  assert.deepEqual(
    planRows.map((row) => row.props.href),
    ["/meal-plans/week-of-oct-19", "/meal-plans/week-of-oct-26"],
    "plan rows navigate by href (#248)",
  );
  const createPlan = findAllByType(plansTree, dist.Button).find(
    (button) => button.props.href === "/meal-plans/new",
  );
  assert.ok(createPlan, "the create-plan action crosses as an href (#248)");
  (planRows[0].props.onActionPress as () => void)();
  assert.deepEqual(deletedPlans, ["week-of-oct-19"], "plan deletes stay callbacks");

  const tabSwitches: string[] = [];
  const mealsTree = pages.MealsHubPage({
    ...base,
    activeTab: "meals",
    onSelectTab: (tab: string) => tabSwitches.push(tab),
  });
  const rows = findAllByType(mealsTree, dist.TextActionCardRow);
  assert.equal(rows.length, 3, "meal rows render through the generic TextActionCardRow (#119)");
  assert.equal(findAllByType(mealsTree, dist.TextLink).length, 0, "the hub renders no TextLink");
  const create = findAllByType(mealsTree, dist.Button).find(
    (button) => button.props.accessibilityLabel === "New meal",
  );
  assert.equal(create?.props.href, "/meals/new", "create actions navigate by href (#248)");
  const tabs = findAllByType(mealsTree, dist.Tabs);
  assert.equal(tabs.length, 1, "the tab switcher renders");
  assert.equal(tabs[0].props.value, "meals", "the active tab crosses as a prop");
  (tabs[0].props.onValueChange as (value: string) => void)("plans");
  assert.deepEqual(tabSwitches, ["plans"], "the tab switch reports out as an intent");
  const types = readFileSync(join(root, "dist", "pages", "eciperay", "MealsHubPage.d.ts"), "utf8");
  assert.match(
    types,
    /onSelectTab: \(tab: MealsHubPageTab\) => void/,
    "the tab switch reports out as an intent",
  );
  assert.match(types, /createMealHref: string/);
  assert.match(types, /createPlanHref: string/);
  assert.match(types, /onDeleteMeal: \(mealId: string\) => void/);
  assert.match(types, /onDeletePlan: \(planId: string\) => void/);
  assert.doesNotMatch(
    types,
    /onCreateMeal|onCreatePlan|onMealPress|onPlanPress/,
    "no press callbacks for navigation (#248)",
  );
});
