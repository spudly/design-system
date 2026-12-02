/* eslint-disable test-colocation/exact-base-name -- this file IS MealPlanDetailPage's test, split from MealPlanDetailPage.test.ts under a Drag suffix: a same-basename .test.ts + .test.tsx pair in one directory is dropped from the tsconfig.eslint program (the .tsx linted as "not found in any of the provided project(s)") */
/**
 * Behavioral tests for MealPlanDetailPage's drag-and-drop
 * render props (spudly/design-system#965, eciperay #646
 * tranche 4).
 *
 * The page gains four optional render props mirroring the
 * #926 precedent in RecipeIngredientListView: the DS owns the
 * drag-handle visual (the DragHandleView grip) and hosts keep
 * drag behavior — `renderEntryDragHandle` /
 * `renderMemberDragHandle` receive the DS grip to wrap in the
 * host's activator, and `renderDayDropTarget` /
 * `renderEntryDropTarget` receive the rendered day column /
 * entry to wrap in the host's droppable activator. Entries
 * also gain the day model's drop-state fields
 * (`isDropTarget` / `isDropActive`), rendered as the entry's
 * drop outline / highlight.
 *
 * These are rendered-output assertions (SSR against the built
 * page), not source scans: they pin that the callbacks run
 * once per entry / member / day with the DS grip node, that
 * the host wrappers' output lands in the rendered page, that
 * omitting every render prop renders the page exactly as
 * before (no grip, no wrapper), and that an entry's
 * drop-state fields change its rendered treatment.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { makeRenderToHtml } from "../../../test/wholePageFlow.js";

// MealPlanDetailPage imports react-native (useWindowDimensions,
// #941), whose Flow-typed source plain Node cannot parse;
// redirect the bare specifier to an inert stub before the page
// module is imported, mirroring src/widgets/skeletonLoading
// .test.tsx. The stub reports a wide viewport, so the page
// takes its week view when days are supplied.
const reactNativeStubUrl =
  "data:text/javascript,export%20function%20FlatList%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20View%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20useWindowDimensions%28%29%7Breturn%20%7Bwidth%3A1280%2Cheight%3A800%2Cscale%3A2%2CfontScale%3A2%7D%3B%7D%0A";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- node:module register() loads external/data-URL loader hooks before test imports; registerHooks() cannot register hook modules by URL
register(
  `data:text/javascript,${
    encodeURIComponent(
      `export async function resolve(specifier, context, nextResolve) {\n` +
        `  if (specifier === "react-native") return { shortCircuit: true, url: ${JSON.stringify(reactNativeStubUrl)} };\n` +
        `  return nextResolve(specifier, context);\n` +
        `}`,
    )}`,
);

// Runtime imports are lazy (inside the loader) so the file's
// tests still run and report when the build output is missing
// or broken, instead of failing at import time.
type Runtime = Record<string, unknown> & {
  MealPlanDetailPage: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = (await import("react")) as { default: unknown };
    const React: unknown = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: (node: ReactNode) => string;
    };
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    // The pages barrel is not Node-importable (some pages import
    // react-native), so the page under test loads from its own
    // module.
    const pageModule = (await import(
      "../../../dist/pages/eciperay/MealPlanDetailPage.js"
    )) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      createTamaguiConfig: dist.createTamaguiConfig,
      baseTheme: dist.baseTheme,
      MealPlanDetailPage: pageModule.MealPlanDetailPage,
    } as Runtime;
  })();
  return runtimePromise;
}

const renderToHtml = makeRenderToHtml(loadRuntime);

type EntryFixture = Record<string, unknown> & { id: string; title: string };
type MemberFixture = Record<string, unknown> & { id: string; title: string };

const mealEntry: EntryFixture = {
  id: "entry-dinner",
  kind: "meal",
  targetId: "meal-dinner",
  href: "/meals/meal-dinner",
  title: "Sunday Dinner",
  subtitle: "Qty 1 · 2 recipes",
  members: [
    {
      id: "recipe:recipe-roast",
      targetId: "recipe-roast",
      href: "/recipes/recipe-roast",
      title: "Herb Roast Chicken",
    },
    {
      id: "recipe:recipe-salad",
      targetId: "recipe-salad",
      href: "/recipes/recipe-salad",
      title: "Garden Salad",
    },
  ] as MemberFixture[],
};

const recipeEntry: EntryFixture = {
  id: "entry-soup",
  kind: "recipe",
  targetId: "recipe-soup",
  href: "/recipes/recipe-soup",
  title: "Tomato Soup",
  subtitle: "Qty 1 · 4 servings",
};

const baseProps = {
  state: "ready",
  title: "This week",
  shoppingListHref: "/meal-plans/this-week/shopping-list",
  editHref: "/meal-plans/this-week/edit",
  entries: [mealEntry, recipeEntry],
};

const dayFixture = {
  id: "day-monday",
  label: "Monday",
  dateLabel: "2026-10-19",
  entries: [mealEntry, recipeEntry],
  dailyTotals: [{ label: "Calories", valueLabel: "1,850 cal" }],
};

void test("render props run per entry and member with the DS grip node (#965)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const { createElement: h } = (await import("react")) as {
    createElement: (
      type: unknown,
      props: Record<string, unknown> | null,
      ...children: unknown[]
    ) => ReactNode;
  };
  const entryCalls: { entry: EntryFixture; grip: ReactNode }[] = [];
  const memberCalls: { entry: EntryFixture; member: MemberFixture; grip: ReactNode }[] = [];
  const html = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      renderEntryDragHandle={(entry: EntryFixture, grip: ReactNode) => {
        entryCalls.push({ entry, grip });
        return h("span", null, `ENTRY-HANDLE:${entry.id}:`, grip as never);
      }}
      renderMemberDragHandle={(
        entry: EntryFixture,
        member: MemberFixture,
        grip: ReactNode,
      ) => {
        memberCalls.push({ entry, member, grip });
        return h("span", null, `MEMBER-HANDLE:${member.id}:`, grip as never);
      }}
    />,
  );
  assert.deepEqual(
    entryCalls.map((call) => call.entry.id),
    ["entry-dinner", "entry-soup"],
    "the entry handle callback runs once per entry, in order",
  );
  assert.deepEqual(
    memberCalls.map((call) => call.member.id),
    ["recipe:recipe-roast", "recipe:recipe-salad"],
    "the member handle callback runs once per meal member",
  );
  assert.ok(
    memberCalls.every((call) => call.entry.id === "entry-dinner"),
    "member calls carry their owning entry",
  );
  assert.ok(
    [...entryCalls, ...memberCalls].every(
      (call) => call.grip !== null && call.grip !== undefined,
    ),
    "every handle call receives the DS grip node",
  );
  assert.ok(html.includes("ENTRY-HANDLE:entry-dinner"), "the entry wrapper renders");
  assert.ok(html.includes("MEMBER-HANDLE:recipe:recipe-roast"), "the member wrapper renders");
  assert.ok(
    html.includes('aria-label="Drag to reorder"'),
    "the DS grip renders inside the host wrappers",
  );
});

void test("drop-target render props wrap each day and entry in the week grid (#965)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const { createElement: h } = (await import("react")) as {
    createElement: (
      type: unknown,
      props: Record<string, unknown> | null,
      ...children: unknown[]
    ) => ReactNode;
  };
  const dayCalls: string[] = [];
  const entryCalls: string[] = [];
  const html = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      weekView={{ days: [dayFixture] }}
      renderDayDropTarget={(day: { id: string }, children: ReactNode) => {
        dayCalls.push(day.id);
        return h("span", null, `DAY-DROP:${day.id}:`, children as never);
      }}
      renderEntryDropTarget={(entry: EntryFixture, children: ReactNode) => {
        entryCalls.push(entry.id);
        return h("span", null, `ENTRY-DROP:${entry.id}:`, children as never);
      }}
    />,
  );
  assert.deepEqual(dayCalls, ["day-monday"], "the day drop callback runs once per day");
  assert.deepEqual(
    entryCalls,
    ["entry-dinner", "entry-soup"],
    "the entry drop callback runs once per rendered entry",
  );
  assert.ok(html.includes("DAY-DROP:day-monday"), "the day wrapper renders");
  assert.ok(html.includes("ENTRY-DROP:entry-soup"), "the entry wrapper renders");
  assert.ok(html.includes("Monday"), "the wrapped day column still renders");
  assert.ok(html.includes("Tomato Soup"), "the wrapped entry still renders");
});

void test("omitted render props render today's structure — no grip, no wrapper (#965)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(<MealPlanDetailPage {...baseProps} />);
  assert.ok(html.includes("Sunday Dinner"), "the meal entry renders");
  assert.ok(html.includes("Herb Roast Chicken"), "the meal member renders");
  assert.ok(html.includes("Tomato Soup"), "the recipe entry renders");
  assert.ok(
    !html.includes('aria-label="Drag to reorder"'),
    "no drag grip renders when the handle props are omitted",
  );
  assert.ok(!html.includes("HANDLE"), "no host handle renders");
  assert.ok(!html.includes("DROP:"), "no host drop wrapper renders");
});

void test("entry drop-state fields drive the entry's drop highlight (#965)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const plain = await renderToHtml(<MealPlanDetailPage {...baseProps} />);
  const targeted = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      entries={[mealEntry, { ...recipeEntry, isDropTarget: true }]}
    />,
  );
  const active = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      entries={[mealEntry, { ...recipeEntry, isDropTarget: true, isDropActive: true }]}
    />,
  );
  assert.notEqual(
    targeted,
    plain,
    "isDropTarget changes the entry's rendered treatment (the dashed outline)",
  );
  assert.notEqual(
    active,
    targeted,
    "isDropActive changes the entry's rendered treatment again (the highlight)",
  );
  assert.ok(active.includes("Tomato Soup"), "the highlighted entry still renders its row");
});
