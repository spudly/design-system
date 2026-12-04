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
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import {
  loadMealPlanDetailPageRuntime as loadRuntime,
  mealPlanDetailBaseProps as baseProps,
  mealPlanDetailDayFixture as dayFixture,
  mealPlanMealEntry as mealEntry,
  mealPlanRecipeEntry as recipeEntry,
  renderMealPlanDetailPageToHtml as renderToHtml,
  type MealPlanEntryFixture as EntryFixture,
  type MealPlanMemberFixture as MemberFixture,
} from "../../../test/mealPlanDetailPageRuntime.js";

// The shared loader, render helper, and page fixtures live in
// test/mealPlanDetailPageRuntime.ts (shared with
// MealPlanDetailPageSnackbar.test.tsx).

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
      renderMemberDragHandle={(entry: EntryFixture, member: MemberFixture, grip: ReactNode) => {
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
    [...entryCalls, ...memberCalls].every((call) => call.grip !== null && call.grip !== undefined),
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
