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
 * The contracts pinned here:
 * 1. All six pages are exported from the pages barrel index.
 * 2. Every page is a controlled view: no state of its own
 *    (stories hold state instead), no app imports, no
 *    react-native imports, no fetching.
 * 3. The form pages are controlled per-field (value +
 *    change callback), pick entries through the DS
 *    AutocompletePicker search contract (#383: search text
 *    out, results/isSearching in, select/remove intents out,
 *    selected view-models in separately from the results —
 *    never a Set, never a full option list), render
 *    per-selected quantity/servings steppers, and submit as
 *    a bare `onSubmit` intent.
 * 4. ShoppingListPage's check-off is controlled per line
 *    (`isChecked` in, `onToggleLine` out), its rows carry
 *    real checkbox semantics (never the app's ☑/☐ text
 *    glyphs), and quantities cross pre-composed
 *    (`quantityLabel`).
 * 5. MealCookingModePage's progression is controlled
 *    (`stepIndex` in; prev/next/done out), its bounds follow
 *    the DS PrevNextNav convention (back omitted on the
 *    first step), and it sets no font-size-derived
 *    lineHeight (the #162 ban).
 * 6. MealDetailPage and MealsHubPage take pre-composed
 *    subtitles; the hub composes MealPlansPage for its
 *    plans tab (never a nested scroll shell of its own) and
 *    reports the tab switch as an intent.
 * 7. Stories cover the states Chromatic / Android VR
 *    capture for each page.
 *
 * Source scans, like the other page contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function pageSource(name: string) {
  // StepNavControls is shared page scaffolding (#710: src/pages/shared/).
  const dir = name === "StepNavControls" ? "shared" : "eciperay";
  return readFileSync(join(root, "src", "pages", dir, `${name}.tsx`), "utf8");
}

function storySource(name: string) {
  return readFileSync(join(root, "src", "pages", "eciperay", `${name}.stories.tsx`), "utf8");
}

const PAGES = [
  "MealFormPage",
  "MealPlanFormPage",
  "ShoppingListPage",
  "MealCookingModePage",
  "MealDetailPage",
  "MealsHubPage",
];

void test("all six B3b pages are exported from the pages barrel", () => {
  const index = readFileSync(join(root, "src", "pages", "index.ts"), "utf8");
  for (const name of PAGES) {
    assert.ok(index.includes(name), `${name} must be exported from src/pages/index.ts`);
    assert.ok(
      index.includes(`from "./eciperay/${name}.js"`),
      `${name} must be exported from its own module`,
    );
  }
});

void test("every B3b page is controlled: no own state, no app or react-native imports, no fetching", () => {
  for (const name of PAGES) {
    const page = pageSource(name);
    assert.ok(!page.includes("useState"), `${name} must not own state`);
    assert.ok(!page.includes("@eciperay"), `${name} must not import an app package`);
    assert.ok(!page.includes("react-native"), `${name} must not import react-native`);
    assert.ok(!page.includes("useQuery"), `${name} must not fetch`);
  }
});

void test("MealFormPage is controlled per field and submits as a bare intent", () => {
  const mealForm = pageSource("MealFormPage");
  for (const prop of [
    "onTitleChange",
    "onNotesChange",
    "onSearchTextChange",
    "onSelectRecipe",
    "onRemoveRecipe",
    "onServingsChange",
    "onSubmit",
  ]) {
    assert.ok(mealForm.includes(prop), `MealFormPage must take ${prop}`);
  }
  assert.ok(mealForm.includes("AutocompletePicker"), "MealFormPage renders the AutocompletePicker");
  assert.ok(mealForm.includes("searchResults"), "MealFormPage takes the host's search results");
  assert.ok(mealForm.includes("selectedRecipes"), "selected view-models cross separately (#383)");
  for (const retired of [
    "CheckboxSelectList",
    "recipeOptions",
    "selectedRecipeIds",
    "onToggleRecipe",
  ]) {
    assert.ok(!mealForm.includes(retired), `MealFormPage must not keep ${retired} (#383)`);
  }
  assert.ok(
    !mealForm.includes("new Set"),
    "MealFormPage must not convert to a Set — the host does",
  );
});

void test("MealPlanFormPage is controlled per field and submits as a bare intent", () => {
  const planForm = pageSource("MealPlanFormPage");
  for (const prop of [
    "onTitleChange",
    "onNotesChange",
    "onStartsOnChange",
    "onEndsOnChange",
    "onSearchTextChange",
    "onSelectEntry",
    "onRemoveEntry",
    "onQuantityChange",
    "onRecipeServingsChange",
    "onSubmit",
  ]) {
    assert.ok(planForm.includes(prop), `MealPlanFormPage must take ${prop}`);
  }
  assert.ok(
    planForm.includes("AutocompletePicker"),
    "MealPlanFormPage renders the AutocompletePicker",
  );
  assert.ok(planForm.includes("searchResults"), "MealPlanFormPage takes the host's search results");
  assert.ok(planForm.includes("selectedEntries"), "selected view-models cross separately (#383)");
  for (const retired of ["CheckboxSelectList", "entryOptions", "selectedKeys", "onToggleEntry"]) {
    assert.ok(!planForm.includes(retired), `MealPlanFormPage must not keep ${retired} (#383)`);
  }
  assert.ok(
    !planForm.includes("new Set"),
    "MealPlanFormPage must not convert to a Set — the host does",
  );
});

void test("MealFormPage servings-to-eat controls render alongside servings-to-cook (#659)", () => {
  const page = pageSource("MealFormPage");
  for (const prop of ["servingsToEatByRecipeId", "onServingsToEatChange"]) {
    assert.ok(page.includes(prop), `MealFormPage must take ${prop}`);
  }
  assert.ok(
    page.includes(`label={\`Servings to cook · \${recipe.label}\`}`),
    "the existing stepper is renamed to the #363 servings-to-cook label",
  );
  assert.ok(
    page.includes(`label={\`Servings to eat · \${recipe.label}\`}`),
    "a second stepper carries the #363 servings-to-eat label",
  );
  assert.ok(
    page.includes("value={servingsToEatByRecipeId?.[recipe.id] ?? recipe.servings}"),
    "the eat stepper falls back only to the recipe's own servings",
  );
  assert.ok(
    !page.includes("servingsToEatByRecipeId?.[recipe.id] ?? servingsByRecipeId"),
    "the eat stepper must not bake in the host's follow-cook fallback",
  );
  assert.ok(
    page.includes("onServingsToEatChange?.(recipe.id, value)"),
    "eat edits report through the eat callback",
  );
  assert.ok(
    page.includes("onServingsChange(recipe.id, value)"),
    "cook edits still report through the cook callback, independently of the eat callback",
  );
});

void test("MealPlanFormPage servings-to-eat controls render alongside servings-to-cook (#659)", () => {
  const page = pageSource("MealPlanFormPage");
  for (const prop of ["servingsToEatByRecipeId", "onRecipeServingsToEatChange"]) {
    assert.ok(page.includes(prop), `MealPlanFormPage must take ${prop}`);
  }
  assert.ok(
    page.includes(`label={\`Servings to cook · \${option.title}\`}`),
    "the existing stepper is renamed to the #363 servings-to-cook label",
  );
  assert.ok(
    page.includes(`label={\`Servings to eat · \${option.title}\`}`),
    "a second stepper carries the #363 servings-to-eat label",
  );
  assert.ok(
    page.includes("value={servingsToEatByRecipeId?.[recipeId] ?? option.servings ?? 1}"),
    "the eat stepper falls back only to the recipe's own servings",
  );
  assert.ok(
    !page.includes("servingsToEatByRecipeId?.[recipeId] ?? servingsByRecipeId"),
    "the eat stepper must not bake in the host's follow-cook fallback",
  );
  assert.ok(
    page.includes("onRecipeServingsToEatChange?.(recipeId, value)"),
    "eat edits report through the eat callback",
  );
  assert.ok(
    page.includes("onRecipeServingsChange?.(recipeId, value)"),
    "cook edits still report through the cook callback, independently of the eat callback",
  );
});

void test("MealFormPage ingredient servings-to-eat round-trips blank and divergent values (#659)", () => {
  const page = pageSource("MealFormPage");
  assert.ok(page.includes("servingsToEat: string"), "the ingredient type carries servingsToEat");
  assert.ok(
    page.includes(`label={\`\${entryLabel} — Servings to eat\`}`),
    "each entry renders a servings-to-eat field beside its servings field",
  );
  assert.ok(
    page.includes('placeholder="Servings to eat this entry covers"'),
    "the eat field carries its placeholder",
  );
  assert.ok(
    page.includes("onIngredientChange?.(ingredient.id, { servingsToEat: value })"),
    "eat edits report through onIngredientChange with a servingsToEat patch",
  );
  const fixture = readFileSync(join(root, "src", "pages", "shared", "fixtures.ts"), "utf8");
  assert.ok(fixture.includes('servingsToEat: ""'), "a fixture entry covers the blank eat case");
  assert.ok(
    fixture.includes('servingsToEat: "6"'),
    "a fixture entry covers a set eat value alongside its servings",
  );
  assert.ok(
    fixture.includes('servingsToEatByRecipeId: { "tuscan-chicken": 6, "fudgy-brownies": 4 }'),
    "the meal fixture covers eat equal to cook (6 = 6) and eat divergent from cook (4 of 12)",
  );
  assert.ok(
    fixture.includes('servingsToEatByRecipeId: { "tuscan-chicken": 6, "stuffed-peppers": 3 }'),
    "the plan fixture covers eat equal to cook (6 = 6) and eat divergent from cook (3 of 6)",
  );
});

void test("meal form steppers floor servings and quantity at 1 (#362)", () => {
  for (const name of ["MealFormPage", "MealPlanFormPage"]) {
    const source = pageSource(name);
    const steppers = source.split("<NumberStepper").slice(1);
    assert.ok(steppers.length > 0, `${name} renders at least one NumberStepper`);
    for (const stepper of steppers) {
      const props = stepper.split("/>")[0];
      assert.ok(
        props.includes("min={1}"),
        `${name}: every NumberStepper must pass min={1} so servings/quantity cannot reach 0`,
      );
    }
  }
});

void test("ShoppingListPage check-off is controlled per line with real checkbox semantics", () => {
  const page = pageSource("ShoppingListPage");
  assert.ok(page.includes("isChecked"), "each line carries its checked state in");
  assert.ok(page.includes("onToggleLine"), "toggles report out through onToggleLine");
  assert.ok(
    page.includes("CheckboxField"),
    "rows render through the unified CheckboxField's list shape since #713 retired CheckRow — the checkbox semantics and the checked strike-through are pinned in src/widgets/form/CheckboxField.test.ts",
  );
  assert.ok(page.includes("label={line.name}"), "row labels use each line's name");
  assert.ok(
    page.includes("checked={line.isChecked}"),
    "row checked state uses each line's isChecked",
  );
  assert.ok(
    page.includes("onToggleLine(line.key)"),
    "toggles report the line's key through onToggleLine",
  );
  assert.ok(!page.includes("☑") && !page.includes("☐"), "the app's text glyphs must not cross");
  assert.ok(page.includes("quantityLabel"), "quantities cross pre-composed");
});

void test("MealCookingModePage progression is controlled and bounded by the PrevNextNav convention", () => {
  const page = pageSource("MealCookingModePage");
  for (const prop of ["stepIndex", "onPrev", "onNext", "onDone"]) {
    assert.ok(page.includes(prop), `MealCookingModePage must take ${prop}`);
  }
  // The nav composition itself is shared with CookingModePage in
  // StepNavControls (#587 phase 3 tranche 5) — the convention pins
  // follow it there; the page pins the wiring.
  const nav = pageSource("StepNavControls");
  assert.ok(
    page.includes("<StepNavControls"),
    "the page renders the shared StepNavControls inside its StepOverlay",
  );
  assert.ok(
    nav.includes("activeIndex === 0 ? {} : { onBack: props.onPrev }"),
    "the back button is omitted on the first step (the DS PrevNextNav convention)",
  );
  assert.ok(nav.includes("StepDots"), "progress renders through the DS StepDots");
  assert.ok(
    !page.includes("lineHeight"),
    "no lineHeight — a font-size-derived one is the #162 ban",
  );
  assert.ok(
    !/import[^;]*CookingModeParts/.test(page),
    "the G9 parts family stays app-side; the page must not import it",
  );
});

void test("MealCookingModePage header numbers steps by their combined position, not the per-recipe stepNumber (eciperay#324)", () => {
  const page = pageSource("MealCookingModePage");
  // The header's numerator is the combined index (stepIndex + 1)
  // and its denominator is the combined total (steps.length) —
  // the same combined position StepDots reports as its
  // progressbar label ("Step N of M" from activeIndex + 1).
  /* eslint-disable no-template-curly-in-string -- the expected source text intentionally contains a template literal */
  assert.ok(
    page.includes(
      "stepLabel={`Step ${stepIndex + 1} of ${steps.length} · ${current.recipeTitle}`}",
    ),
    "the step header must read the combined position: stepIndex + 1 of steps.length",
  );
  /* eslint-enable no-template-curly-in-string -- end of the expected source-text literal block */
  assert.ok(
    page.includes("count={steps.length}") && page.includes("activeIndex={stepIndex}"),
    "progress must keep reporting the same combined stepIndex the header uses",
  );
  assert.ok(
    pageSource("StepNavControls").includes(
      "StepDots count={props.count} activeIndex={props.activeIndex}",
    ),
    "the shared nav feeds that combined position to StepDots",
  );
  // A step's stepNumber is per-recipe: in the fixture's combined
  // sequence (3 steps from the first recipe, then the second
  // recipe's first step) the final step carries stepNumber 1 at
  // combined index 3, so a header built from stepNumber reads
  // "Step 1 of 4" while progress reads "Step 4 of 4".
  assert.ok(
    !page.includes("current.stepNumber"),
    "the step header must not use current.stepNumber — it restarts per recipe",
  );
  const fixture = readFileSync(join(root, "src", "pages", "shared", "fixtures.ts"), "utf8");
  const cookingFixture = fixture.slice(fixture.indexOf("mealCookingFixture"));
  const stepNumbers = [...cookingFixture.matchAll(/stepNumber: (\d+)/g)]
    .slice(0, 4)
    .map((match) => Number(match[1]));
  assert.deepEqual(
    stepNumbers,
    [1, 2, 3, 1],
    "the cooking fixture must keep a combined sequence whose per-recipe stepNumber restarts, so the LastStep story exercises this regression",
  );
});

void test("MealDetailPage members are view-models with pre-composed subtitles", () => {
  const page = pageSource("MealDetailPage");
  assert.ok(page.includes("subtitle"), "member subtitles cross pre-composed");
  assert.ok(page.includes("isUnavailable"), "unavailable members render their suffix from a flag");
  assert.ok(page.includes("(unavailable)"), "the unavailable suffix renders in the page");
  // #248: Cook and Edit navigate, and each member row is a link —
  // they cross as hrefs, not press callbacks.
  for (const prop of ["cookHref", "editHref", "href: string"]) {
    assert.ok(page.includes(prop), `MealDetailPage must take ${prop}`);
  }
  for (const prop of ["onCook", "onEdit", "onRecipePress"]) {
    assert.ok(!page.includes(prop), `MealDetailPage must not take ${prop} (#248)`);
  }
});

void test("MealDetailPage direct ingredients render as plain rows in their own section (#440)", () => {
  const page = pageSource("MealDetailPage");
  assert.ok(page.includes("MealDetailPageIngredient"), "direct ingredients cross as view-models");
  assert.ok(
    page.includes("ingredients?: MealDetailPageIngredient[]"),
    "the prop is optional (additive)",
  );
  assert.ok(
    page.includes('<SectionCard title="Ingredients">'),
    "direct ingredients render in an Ingredients section after Recipes",
  );
  assert.ok(
    page.includes("ingredients.length > 0"),
    "the section is omitted when there are no direct ingredients",
  );
  // A direct ingredient has no destination: its row must be a
  // plain row — no href, no press (Stephen's link-naming rule).
  const ingredientsBlock = page.split('<SectionCard title="Ingredients">')[1] ?? "";
  assert.ok(ingredientsBlock.includes("MarkableRow"), "ingredient rows render through MarkableRow");
  assert.ok(!ingredientsBlock.includes("href"), "ingredient rows carry no href");
  assert.ok(!ingredientsBlock.includes("onPress"), "ingredient rows carry no press callback");
});

void test("MealFormPage direct ingredients are controlled entries with an opt-in section (#440)", () => {
  const page = pageSource("MealFormPage");
  for (const prop of [
    "ingredients",
    "onAddIngredient",
    "onRemoveIngredient",
    "onIngredientChange",
  ]) {
    assert.ok(page.includes(prop), `MealFormPage must take ${prop}`);
  }
  assert.ok(page.includes("MealFormPageIngredient"), "ingredient entries cross as view-models");
  assert.ok(
    page.includes("ingredients.some((ingredient) => ingredient.name.trim().length > 0)"),
    "a meal of only direct ingredients is submittable once an entry has a name (no recipe required; an empty draft does not count)",
  );
  assert.ok(
    page.includes("onAddIngredient && onIngredientChange"),
    "the editable section renders only when both its add and edit handlers are present",
  );
  assert.ok(
    page.includes(`accessibilityLabel={\`Remove \${entryLabel}\`}`),
    "each entry's remove control carries an accessible name",
  );
  assert.ok(
    page.includes('accessibilityLabel="Add ingredient"'),
    "the add control carries an accessible name",
  );
});

void test("MealsHubPage composes MealPlansPage for the plans tab and reports the tab intent", () => {
  const page = pageSource("MealsHubPage");
  assert.ok(page.includes("MealPlansPage"), "the plans tab hosts the DS MealPlansPage");
  assert.ok(page.includes("onSelectTab"), "the tab switch reports out as an intent");
  assert.ok(page.includes("activeTab"), "the active tab crosses as a prop");
  assert.ok(page.includes("subtitle"), "meal subtitles cross pre-composed");
  // #248: both create actions navigate and each meal row is a
  // link, so they cross as hrefs; the deletes stay callbacks.
  for (const prop of ["createMealHref", "createPlanHref", "onDeleteMeal", "onDeletePlan"]) {
    assert.ok(page.includes(prop), `MealsHubPage must take ${prop}`);
  }
  for (const prop of ["onCreateMeal", "onCreatePlan", "onMealPress", "onPlanPress"]) {
    assert.ok(!page.includes(prop), `MealsHubPage must not take ${prop} (#248)`);
  }
  // Stephen's #248 ruling: an action never renders in link form —
  // the row Delete is a ghost Button (#464), never a TextLink.
  // Since the #119 de-styling the row renders through the generic
  // TextActionCardRow; the ghost Button rendering itself is pinned
  // in src/widgets/content/TextActionCardRow.test.ts.
  assert.ok(
    page.includes("TextActionCardRow"),
    "meal rows render through the generic TextActionCardRow (#119)",
  );
  assert.ok(!page.includes("TextLink"), "MealsHubPage must not render a TextLink");
});

void test("stories cover the captured states for each B3b page", () => {
  const expectedStories = {
    MealFormPage: ["Default", "NoSelection", "SaveError", "WithDirectIngredients"],
    MealPlanFormPage: ["Default", "NoSelection"],
    ShoppingListPage: ["Default", "Loading", "Empty"],
    MealCookingModePage: ["Default", "FirstStep", "LastStep", "LoadError"],
    MealDetailPage: ["Default", "NoNotesOrNutrition", "WithDirectIngredients"],
    MealsHubPage: ["Default", "PlansTab", "Empty"],
  };
  for (const [name, stories] of Object.entries(expectedStories)) {
    const story = storySource(name);
    assert.ok(
      story.includes(`title: "Pages/Eciperay/${name}"`),
      `${name} stories must declare the organized Pages/Eciperay title`,
    );
    for (const storyName of stories) {
      assert.ok(
        story.includes(`export const ${storyName}`),
        `${name} stories must export ${storyName}`,
      );
    }
  }
});
