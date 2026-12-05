/* eslint-disable test-colocation/exact-base-name -- this file IS MealPlanDetailPage's test, split from MealPlanDetailPage.test.ts under a Picker suffix: a same-basename .test.ts + .test.tsx pair in one directory is dropped from the tsconfig.eslint program (the .tsx linted as "not found in any of the provided project(s)") */
/**
 * Behavioral tests for MealPlanDetailPage's entry / move
 * picker panels and move trigger (spudly/design-system#1062,
 * eciperay #811).
 *
 * The #879-pattern fix: the page renders the DS's internal
 * MealPlanPickerPanel and MealPlanMoveTrigger widgets itself
 * when the host supplies `entryPicker` / `movePicker` /
 * `moveTrigger` view-models. The host keeps the picker state,
 * search, and add / move logic — it supplies a picker prop
 * only while that picker is open and clears it on select or
 * close. The widgets stay internal: no package-root export
 * (pinned in MealPlanDetailPage.test.ts).
 *
 * These are rendered-output assertions (SSR against the built
 * page), not source scans: they pin that a supplied entry
 * picker renders its panel with the search field and options,
 * a supplied move picker renders its days with the current
 * day disabled, a supplied move trigger renders the "Move to
 * day…" control under its accessible name, and that omitting
 * the props (or passing null) renders the page exactly as
 * before — no panel, no trigger.
 */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as pageRuntime from "../../../test/mealPlanDetailPageRuntime.js";

const {
  loadMealPlanDetailPageRuntime: loadRuntime,
  mealPlanDetailBaseProps,
  mealPlanRecipeEntry,
  renderMealPlanDetailPageToHtml: renderToHtml,
} = pageRuntime;

const baseProps = { ...mealPlanDetailBaseProps, entries: [mealPlanRecipeEntry] };

const entryPicker = {
  title: "Add a recipe to Friday",
  searchText: "chicken",
  onSearchChange: () => "search",
  searchPlaceholder: "Search recipes…",
  searchAccessibilityLabel: "Search recipes to add",
  options: [
    {
      id: "recipe:1",
      prefix: "Recipe · ",
      label: "Grilled chicken",
      accessibilityLabel: "Add Grilled chicken",
    },
  ],
  onSelect: () => "select",
  onClose: () => "close",
  closeAccessibilityLabel: "Cancel adding",
};

const movePicker = {
  title: "Move “Grilled chicken” to…",
  options: [
    { id: "day:Tuesday", label: "Tuesday", suffix: " (current day)", disabled: true },
    { id: "day:Friday", label: "Friday", accessibilityLabel: "Move Grilled chicken to Friday" },
  ],
  selectedValue: "day:Friday",
  onSelect: () => "select",
  onClose: () => "close",
  closeAccessibilityLabel: "Cancel moving",
};

void test("a supplied entry picker renders its panel with search, options, and close (#1062)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(<MealPlanDetailPage {...baseProps} entryPicker={entryPicker} />);
  assert.ok(html.includes("Add a recipe to Friday"), "the picker title must render");
  assert.ok(html.includes('aria-label="Search recipes to add"'), "the search field must render");
  assert.ok(html.includes('aria-label="Add Grilled chicken"'), "the option must render");
  assert.ok(html.includes('aria-label="Cancel adding"'), "the close control must render");
  assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
});

void test("a supplied move picker renders its days with the current day disabled (#1062)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(<MealPlanDetailPage {...baseProps} movePicker={movePicker} />);
  assert.ok(html.includes("Move “Grilled chicken” to…"), "the picker title must render");
  assert.ok(html.includes("(current day)"), "the current day's suffix must render");
  assert.ok(html.includes('aria-label="Move Grilled chicken to Friday"'));
  assert.ok(html.includes('aria-selected="true"'), "the selected day must report selected");
  assert.ok(html.includes('aria-label="Cancel moving"'), "the close control must render");
});

void test("a supplied move trigger renders the Move to day… control (#1062)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanDetailPage {...baseProps} moveTrigger={{ onPress: () => "open" }} />,
  );
  assert.ok(html.includes("Move to day…"), "the trigger label must render");
  assert.ok(
    html.includes('aria-label="Move an entry to another day"'),
    "the trigger must carry its default accessible name",
  );
});

void test("no picker props — the page renders no panel and no trigger (#1062)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  for (const pickerProps of [{}, { entryPicker: null, movePicker: null, moveTrigger: null }]) {
    const html = await renderToHtml(<MealPlanDetailPage {...baseProps} {...pickerProps} />);
    assert.ok(!html.includes("Move to day…"), "no trigger — no move control");
    assert.ok(!html.includes("Add a recipe to Friday"), "no entry picker — no panel");
    assert.ok(!html.includes("Cancel moving"), "no move picker — no panel");
    assert.ok(html.includes("Tomato Soup"), "the page itself still renders its entries");
  }
});
