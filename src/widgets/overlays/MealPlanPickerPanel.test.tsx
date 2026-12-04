/**
 * Contract test for MealPlanPickerPanel (design-system #986):
 * the reusable picker/panel surface eciperay #811's meal-plan
 * entry/move picker rework consumes, replacing the host panels
 * (app + web MealPlanEntryPicker / MealPlanMovePicker) composed
 * from raw Tamagui primitives. The contract pinned here:
 *
 * 1. MealPlanPickerPanel and MealPlanMoveTrigger are exported
 *    from the widgets barrel, with semantic props only: title,
 *    options, selected value, search text + onSearchChange,
 *    onSelect, onClose, and host-supplied copy for the search
 *    field, the empty / searching states, and the close
 *    control. The props types do NOT extend a layout/styling
 *    prop set — the component owns its styles completely.
 * 2. Presentation follows the host panels' layout in the
 *    Snackbar treatment (#969): a bottom-anchored floating
 *    panel (absolute, inset one spacing step from the
 *    left/right/bottom edges), token treatment only.
 * 3. The search field is the DS SearchField and renders only
 *    when the host passes the search props (the entry
 *    picker); the move picker omits them.
 * 4. The component is purely presentational: it holds NO
 *    state — the move picker's two-step selection and every
 *    other state stay host-owned.
 * 5. MealPlanMoveTrigger renders the "Move to day…" trigger
 *    label as a DS Button (a callback control, never a link),
 *    defaulting its accessible name to "Move an entry to
 *    another day" (the host screen's label).
 * 6. Runtime (SSR, against the built output): an open panel
 *    renders its title, its options under their host-supplied
 *    accessible names, and the close control; the searching
 *    state replaces the options; a closed panel renders
 *    nothing; the trigger renders its default label and
 *    accessible name.
 *
 * Run against the built output: `npm run build` first (the
 * `test` script does both). The source scan strips comments
 * first, like the other contract tests here, so prose cannot
 * satisfy or trip the patterns.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "../../../test/sourceRead.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

const panel = readCode("src/widgets/overlays/MealPlanPickerPanel.tsx");
const stories = readCode("src/widgets/overlays/MealPlanPickerPanel.stories.tsx");
const barrel = readCode("src/widgets/index.ts");

void test("MealPlanPickerPanel is exported from the widgets barrel (#986)", () => {
  assert.match(
    barrel,
    /export \{\s*MealPlanPickerPanel,\s*MealPlanMoveTrigger,\s*type MealPlanMoveTriggerProps,\s*type MealPlanPickerOption,\s*type MealPlanPickerPanelProps,\s*\} from "\.\/overlays\/MealPlanPickerPanel\.js"/,
  );
});

void test("MealPlanPickerPanel declares the semantic props and no styling props (#986)", () => {
  assert.match(panel, /title: string/);
  assert.match(panel, /options: MealPlanPickerOption\[\]/);
  assert.match(panel, /selectedValue\?: string/);
  assert.match(panel, /onSelect: \(option: MealPlanPickerOption\) => void/);
  assert.match(panel, /onClose: \(\) => void/);
  assert.match(panel, /searchText\?: string/);
  assert.match(panel, /onSearchChange\?: \(text: string\) => void/);
  assert.match(panel, /isSearching\?: boolean/);
  assert.match(panel, /emptyMessage\?: string/);
  assert.match(panel, /closeLabel\?: string/);
  assert.match(panel, /closeAccessibilityLabel\?: string/);
  assert.doesNotMatch(panel, /ColProps|RowProps/);
  assert.doesNotMatch(panel, /\binterface\s/);
});

void test("MealPlanPickerPanel is host-controlled and purely presentational (#986)", () => {
  assert.match(panel, /open = true/);
  assert.match(panel, /if \(!open\) \{\s*return null;/);
  assert.doesNotMatch(panel, /useState|setTimeout|setInterval|useEffect/);
});

void test("MealPlanPickerPanel is a bottom-anchored panel in tokens (#986)", () => {
  assert.match(panel, /name="MealPlanPickerPanel"/);
  assert.match(panel, /position="absolute"/);
  assert.match(panel, /left: tokens\.spacing\[4\]/);
  assert.match(panel, /right: tokens\.spacing\[4\]/);
  assert.match(panel, /bottom: tokens\.spacing\[4\]/);
  assert.match(panel, /backgroundColor="\$surface"/);
  assert.match(panel, /borderColor="\$borderColor"/);
  assert.match(panel, /borderRadius=\{tokens\.radii\.xl\}/);
});

void test("the search field is the DS SearchField, gated on the search props (#986)", () => {
  assert.match(panel, /<SearchField/);
  assert.match(panel, /searchText !== undefined && onSearchChange !== undefined/);
  assert.match(panel, /value=\{searchText\}/);
  assert.match(panel, /onChangeText=\{onSearchChange\}/);
  assert.match(panel, /aria-label=\{searchAccessibilityLabel\}/);
});

void test("option rows carry host accessible names and selected/disabled states (#986)", () => {
  assert.match(panel, /accessibilityLabel: option\.accessibilityLabel \?\? composedLabel/);
  assert.match(panel, /accessibilityState: \{ disabled: true, selected \}/);
  assert.match(panel, /accessibilityState: \{ selected \}/);
  assert.match(panel, /accessibilityRole: "button"/);
  assert.match(panel, /onSelect\(option\)/);
  assert.match(panel, /accessibilityLabel=\{closeAccessibilityLabel \?\? closeLabel\}/);
  assert.match(panel, /onPress=\{onClose\}/);
});

void test("MealPlanMoveTrigger renders the Move to day… label as a button (#986)", () => {
  assert.match(panel, /label = "Move to day…"/);
  assert.match(panel, /accessibilityLabel \?\? "Move an entry to another day"/);
  assert.match(panel, /onPress=\{onPress\}/);
});

void test("stories cover the entry, move, empty, searching, closed, and trigger forms (#986)", () => {
  assert.match(stories, /title: "Widgets\/Overlays & Disclosure\/MealPlanPickerPanel"/);
  for (const name of [
    "EntryPicker",
    "EntryPickerSearching",
    "EntryPickerNoMatches",
    "MovePickerEntries",
    "MovePickerDays",
    "MovePickerEmpty",
    "Closed",
  ]) {
    assert.match(stories, new RegExp(`export const ${name}: Story`), `${name} story missing`);
  }
  assert.match(stories, /export const MoveTrigger: StoryObj<typeof MealPlanMoveTrigger>/);
});

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  MealPlanPickerPanel: TestComponent;
  MealPlanMoveTrigger: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      MealPlanPickerPanel: dist.MealPlanPickerPanel as TestComponent,
      MealPlanMoveTrigger: dist.MealPlanMoveTrigger as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("SSR: an open entry panel renders title, search, options, and close (#986)", async () => {
  const { MealPlanPickerPanel } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanPickerPanel
      title="Add a recipe to Friday"
      searchText="chicken"
      onSearchChange={() => "search"}
      searchPlaceholder="Search recipes…"
      searchAccessibilityLabel="Search recipes to add"
      options={[
        {
          id: "recipe:1",
          prefix: "Recipe · ",
          label: "Grilled chicken",
          accessibilityLabel: "Add Grilled chicken",
        },
      ]}
      onSelect={() => "select"}
      onClose={() => "close"}
      closeAccessibilityLabel="Cancel adding"
    />,
  );
  assert.ok(html.includes("Add a recipe to Friday"), `expected title in: ${html.slice(0, 600)}`);
  assert.ok(html.includes('aria-label="Search recipes to add"'));
  assert.ok(html.includes('aria-label="Add Grilled chicken"'));
  assert.ok(html.includes("Recipe · "));
  assert.ok(html.includes("Grilled chicken"));
  assert.ok(html.includes('aria-label="Cancel adding"'));
  assert.ok(html.includes("Cancel"));
  assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
});

void test("SSR: the searching state replaces the options (#986)", async () => {
  const { MealPlanPickerPanel } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanPickerPanel
      title="Add a meal to Friday"
      searchText="taco"
      onSearchChange={() => "search"}
      isSearching
      options={[
        { id: "meal:1", prefix: "Meal · ", label: "Taco bowls", accessibilityLabel: "Add Taco bowls" },
      ]}
      onSelect={() => "select"}
      onClose={() => "close"}
    />,
  );
  assert.ok(html.includes("Searching…"));
  assert.ok(!html.includes("Taco bowls"), "stale options must not render while searching");
});

void test("SSR: a move panel renders days with the current day disabled (#986)", async () => {
  const { MealPlanPickerPanel } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanPickerPanel
      title="Move “Grilled chicken” to…"
      options={[
        { id: "day:Tuesday", label: "Tuesday", suffix: " (current day)", disabled: true },
        { id: "day:Friday", label: "Friday", accessibilityLabel: "Move Grilled chicken to Friday" },
      ]}
      selectedValue="day:Friday"
      onSelect={() => "select"}
      onClose={() => "close"}
      closeAccessibilityLabel="Cancel moving"
    />,
  );
  assert.ok(html.includes("Move “Grilled chicken” to…"));
  assert.ok(html.includes("(current day)"));
  assert.ok(html.includes('aria-label="Move Grilled chicken to Friday"'));
  assert.ok(html.includes('aria-selected="true"'), `expected selected state in: ${html.slice(0, 900)}`);
  assert.ok(html.includes('aria-label="Cancel moving"'));
});

void test("SSR: a closed panel renders nothing (#986)", async () => {
  const { MealPlanPickerPanel } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlanPickerPanel
      open={false}
      title="Add a recipe to Friday"
      options={[]}
      onSelect={() => "select"}
      onClose={() => "close"}
    />,
  );
  assert.ok(!html.includes("Add a recipe to Friday"));
});

void test("SSR: the move trigger renders its default label and accessible name (#986)", async () => {
  const { MealPlanMoveTrigger } = await loadRuntime();
  const html = await renderToHtml(<MealPlanMoveTrigger onPress={() => "open"} />);
  assert.ok(html.includes("Move to day…"), `expected trigger label in: ${html.slice(0, 600)}`);
  assert.ok(html.includes('aria-label="Move an entry to another day"'));
});
