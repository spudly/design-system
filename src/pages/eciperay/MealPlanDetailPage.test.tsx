/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract test for MealPlanDetailPage (spudly/design-system#49).
 *
 * MealPlanDetailPage is the design-system port of the Eciperay
 * app's meal plan detail screen (MealPlanDetailView in
 * spudly/eciperay packages/app), and its structure is the
 * contract this test guards in source:
 * 1. The props are a state union: `{ state: "loading" }` renders
 *    only the spinner shell, because the app screen gates on its
 *    loading state and has no distinct not-found UI (a missing
 *    plan stays on the gate). The absence of a not-found member
 *    is pinned — the union grows one only when the app does.
 * 2. The shell is the scrolling ScreenContainer with no
 *    FlatList: the detail's entries are a flat, unpaginated list
 *    inside a section card (no week grid, no virtualization —
 *    #188's bounded-list structure does not apply).
 * 3. The actions are exactly the app screen's: Shopping list
 *    and Edit buttons, entry rows, and the goals section's
 *    set-goals link. There is deliberately no delete callback —
 *    deleting a plan is the list row's action, and adding or
 *    removing entries happens on the plan form screen. Since
 *    #248's navigation rule, every one of those controls
 *    navigates, so they cross as hrefs (the buttons' href
 *    forms, the rows through ListItem's link form, the set-goals
 *    TextLink's href form), not press callbacks.
 * 4. Entries carry two id spaces: the entry's own `id` (the row
 *    key) and the `targetId` the host composes the entry's
 *    `href` from, because a plan can hold the same recipe twice
 *    and meal/recipe rows navigate to different screens. A
 *    recipe entry with lost access renders its "(unavailable)"
 *    suffix and renders as plain content, not a link.
 * 5. The nutrition-goals section is view-modeled, not slotted:
 *    it renders when the plan has goal progress or a nutrition
 *    summary, shows the set-goals hint when no goals are set,
 *    and its link renders only with goalsHref. The absence
 *    of any render slot is pinned (the header's audit: the app's
 *    goal view is pure presentation over data). Since #78 the
 *    section also carries an explicit visibility control
 *    (`goalsSectionVisibility`, default "auto" = the rule above)
 *    so the present-but-unavailable nutrition case can force
 *    the hint-only section.
 * 6. An entry-less plan renders the bare "Entries" section —
 *    this screen has no empty message, unlike the list pages.
 * 7. The component is exported from the pages barrel index,
 *    and stories exercise the Default, Empty, Loading, NoGoals,
 *    NutritionUnavailable (#78), and WeeklyTotals (#414) states
 *    so Chromatic captures them.
 * 9. The weekly-totals band (#414) is an optional view-model
 *    prop: the app supplies per-field weekly-total and
 *    per-day-average rows as pre-labelled `{ label, valueLabel }`
 *    rows, the band pairs them per field in its own "Weekly
 *    totals" section with the row kinds plainly labelled, and
 *    it renders nothing when the prop is omitted, null, or
 *    empty — the page then renders exactly as before.
 * 8. The page carries no styling of its own (#119, tranche 2):
 *    the loading state is a skeleton composition (#278 tranche 4), the entry
 *    rows are the generic ListItem widget (its pressable area,
 *    hairline, and disabled treatment live there — pinned in
 *    src/widgets/data/ListItem.test.ts; the page supplies
 *    the unavailable suffix, and the disabled flag as content),
 *    the goal rows are DetailRow
 *    widgets, the plan title takes Text's `title` variant, the
 *    meta lines take its `hint` variant, and the section spacing
 *    rides the section Col. The page's only entry logic is the
 *    href it passes through.
 *
 * This is a source scan, not a render test: the repo has no JS
 * renderer for these components (Chromatic screenshots in CI),
 * and the invariant is a per-literal property of the source (same
 * rationale as src/pages/eciperay/MealPlansPage.test.ts). Comments are
 * stripped before scanning so prose cannot satisfy — or, for the
 * pinned absences, accidentally trip — the patterns.
 */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import {
  loadMealPlanDetailPageRuntime as loadRuntime,
  mealPlanDetailBaseProps,
  mealPlanDetailBaseProps as baseProps,
  mealPlanDetailDayFixture as dayFixture,
  mealPlanMealEntry as mealEntry,
  mealPlanRecipeEntry,
  mealPlanRecipeEntry as recipeEntry,
  renderMealPlanDetailPageToHtml as renderToHtml,
  type MealPlanEntryFixture as EntryFixture,
  type MealPlanMemberFixture as MemberFixture,
} from "../../../test/mealPlanDetailPageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import * as pageRuntime from "../../../test/mealPlanDetailPageRuntime.js";

const source = readRepoFile("src/pages/eciperay/MealPlanDetailPage.tsx");
const stories = readRepoFile("src/pages/eciperay/MealPlanDetailPage.stories.tsx");
const index = readRepoFile("src/pages/index.ts");
const rootIndex = readRepoFile("src/index.ts");

// Strip block and line comments so documented patterns in prose
// cannot pass the scan.
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("MealPlanDetailPage source is readable and non-trivial", () => {
  assert.ok(code.length > 1000, "expected the full MealPlanDetailPage source");
  assert.match(code, /export function MealPlanDetailPage/);
});

void test("the props are a loading | ready union, with no not-found member", () => {
  assert.match(
    code,
    /export type MealPlanDetailPageProps =\s+\|\s+\{\s+state: "loading";\s+footer\?: BigFooterData;\s+\}\s+\| MealPlanDetailPageReadyProps;/,
  );
  assert.match(
    code,
    /props\.state === "loading"/,
    "the loading branch must key off the state union",
  );
  assert.match(
    code,
    /<LoadingScope active>[\s\S]*?<SectionCard title="Entries" loading>/,
    "the loading state must render the skeleton composition in a LoadingScope (#278 tranche 4)",
  );
  assert.ok(!code.includes("Spinner"), "the loading state renders skeletons, not a Spinner (#278)");
  assert.doesNotMatch(
    code,
    /notFound|NotFound/,
    "the app screen has no not-found state — the union must not invent one",
  );
});

void test("the shell is the scrolling ScreenContainer, with no FlatList", () => {
  assert.match(code, /<ScreenContainer>/, "the detail must render the default (scrolling) shell");
  assert.doesNotMatch(
    code,
    /<FlatList/,
    "the entries are a flat unpaginated list in a section card — no virtualization",
  );
  assert.doesNotMatch(
    code,
    /scrollable=\{false\}/,
    "the shell must scroll, mirroring ScreenScroll",
  );
});

void test("the view-model and href contract matches the declared props", () => {
  assert.match(code, /title: string;/);
  assert.match(code, /entries: MealPlanDetailPageEntry\[\];/);
  assert.match(code, /shoppingListHref: string;/);
  assert.match(code, /editHref: string;/);
  assert.match(code, /goalsHref\?: string;/);
  assert.match(code, /nutritionGoals\?: MealPlanDetailPageNutritionGoals \| null;/);
  assert.doesNotMatch(
    code,
    /onMealPress|onRecipePress|onShoppingListPress|onEditPress|onSetGoalsPress/,
    "every control on this page navigates — #248 leaves no press callbacks behind",
  );
});

void test("the actions are the app screen's — no plan delete; entry editing is opt-in (eciperay #646)", () => {
  assert.match(code, />Shopping list<\/Button>/, "the primary action must be the shopping list");
  assert.match(code, />\s*Edit\s*<\/Button>/, "the secondary action must be Edit");
  assert.doesNotMatch(
    code,
    /onDeletePlan|onPlanDelete/,
    "deleting the plan itself is the list row's action, never this page's",
  );
  // Inline editing (eciperay #646 tranche 1): the detail page edits
  // entries in place when the host supplies these callbacks — each
  // is optional, so a host that omits them gets the read-only page.
  for (const cb of [
    "onAddMealToDay",
    "onAddRecipeToDay",
    "onAddRecipeToMeal",
    "onDeleteEntry",
    "onEntryQuantityChange",
    "onEntryServingsChange",
    "onDeleteMember",
    "onMemberServingsChange",
  ]) {
    assert.match(
      code,
      new RegExp(String.raw`${cb}\??:`),
      `the editing callback ${cb} must be declared`,
    );
  }
});

void test("entry rows are links carrying the entry href, by kind", () => {
  assert.match(
    code,
    /<ListItem[\s\S]*?href=\{entry\.href\}/,
    "entry rows must render through ListItem in its link form, carrying the entry's href (the link rendering itself is pinned in src/widgets/data/ListItem.test.ts)",
  );
  assert.match(code, /kind: "meal" \| "recipe";/, "entries must carry their kind");
  assert.match(
    code,
    /targetId: string;/,
    "entries must carry the host's href source separately from the row key",
  );
  assert.match(code, /href: string;/, "entries must carry their pre-composed href");
});

void test("entries render through ListItem, with availability as content and no kind prefix", () => {
  assert.match(
    code,
    /<ListItem/,
    "entry rows must render through the ListItem widget — its disabled state and link wiring are pinned in src/widgets/data/ListItem.test.ts",
  );
  assert.doesNotMatch(
    code,
    /"Meal · "|"Recipe · "/,
    "entry and member titles carry no kind prefix (Stephen's #1125 review, 2026-12-09): the pill / meal-container shape says the kind",
  );
  assert.match(code, /" \(unavailable\)"/, "the access-lost suffix must render on the title line");
  assert.match(
    code,
    /entry\.kind === "recipe" && entry\.isUnavailable\s+\? \{ isDisabled: true, titleSuffix: " \(unavailable\)" \}/,
    "only a recipe entry can be unavailable — it passes the generic disabled flag and the suffix as content (a disabled ListItem renders no link, so the unavailable row is not a link)",
  );
  assert.match(code, /title=\{entry\.title\}/, "the row must receive the entry's title");
  assert.match(
    code,
    /titleNumberOfLines=\{1\}/,
    "entry and member titles must truncate to a single line (Stephen's #1125 review)",
  );
});

void test("the goals section follows the app's visibility and hint rules", () => {
  assert.match(
    code,
    /\{showGoals \? \(/,
    "the goals section must be guarded by its visibility rule",
  );
  assert.match(
    code,
    /nutritionGoals !== null\) \|\| !!nutritionLabel/,
    "the section renders when the plan has goal progress or a nutrition summary",
  );
  assert.match(code, /Plan total: \{nutritionLabel\}/, "the section repeats the plan total line");
  assert.match(
    code,
    /Set daily nutrition goals to compare this plan\./,
    "the no-goals hint copy must match the app's",
  );
  assert.match(
    code,
    /\{goalsHref \? <TextLink/,
    "the set-goals link must render only when its href is provided",
  );
  assert.match(
    code,
    /<TextLink href=\{goalsHref\}>Set nutrition goals<\/TextLink>/,
    "the link label must match the app's, in TextLink's href form (#248)",
  );
});

void test("an entry-less plan renders the bare Entries section, with no empty message", () => {
  assert.match(code, /<SectionCard title="Entries">/, "the entries section must always render");
  assert.doesNotMatch(
    code,
    /EmptyState/,
    "the app detail screen has no empty-entries message — the bare section is the faithful state",
  );
});

void test("the only render props are the #965 drag-and-drop props", () => {
  // The header audit pinned the absence of any render slot;
  // #965 is the conscious contract change that adds exactly
  // the four drag-and-drop render props (mirroring #926) —
  // the goals section stays view-modeled data, and no other
  // render prop may drift in.
  const renderProps = [...code.matchAll(/render(\w+)\?:/g)].map((match) => match[1]);
  assert.deepEqual(renderProps.sort(), [
    "DayDropTarget",
    "EntryDragHandle",
    "EntryDropTarget",
    "MemberDragHandle",
  ]);
});

void test("the component is exported from the pages barrel index", () => {
  assert.match(index, /MealPlanDetailPage/);
  assert.match(index, /type MealPlanDetailPageProps/);
  assert.match(index, /from "\.\/eciperay\/MealPlanDetailPage\.js"/);
});

void test("the goals section has an explicit visibility control (#78)", () => {
  assert.match(
    code,
    /goalsSectionVisibility\?: "auto" \| "shown" \| "hidden";/,
    "the contract must carry the tri-state visibility control",
  );
  assert.match(
    code,
    /goalsSectionVisibility = "auto"/,
    "auto must be the default so existing consumers keep the original rule",
  );
  assert.match(
    code,
    /goalsSectionVisibility === "shown"/,
    '"shown" must force the section for the present-but-unavailable case',
  );
  assert.match(
    code,
    /goalsSectionVisibility !== "hidden"/,
    '"hidden" must suppress the section even when the auto rule would render it',
  );
  assert.match(
    stories,
    /export const NutritionUnavailable/,
    "a story must exercise the forced hint-only section",
  );
  assert.match(
    stories,
    /goalsSectionVisibility="shown"/,
    "the NutritionUnavailable story must use the explicit control",
  );
});

void test("stories exercise the default, empty, loading, and no-goals states", () => {
  for (const name of ["Default", "Empty", "Loading", "NoGoals"]) {
    assert.match(
      stories,
      new RegExp(`export const ${name}`),
      `MealPlanDetailPage.stories.tsx must export a ${name} story`,
    );
  }
});

void test("the page carries no styling of its own (#119)", () => {
  // Compact split form (the pageWebAria pattern): the banned list
  // cannot grow one-per-line without tripping the line caps.
  const banned =
    "XStack,YStack,style={,className,fontSize=,fontWeight=,color=,backgroundColor=,marginBottom,paddingBottom,paddingBlockEnd,paddingBlockStart,paddingVertical,borderBottom,flexWrap,cursor=,function GoalRow,<GoalRow".split(
      ",",
    );
  for (const item of banned) {
    assert.ok(
      !code.includes(item),
      `MealPlanDetailPage must not contain "${item}" — layout and row treatments live in Col / ButtonRow / ListItem / DetailRow since the #119 tranche-2 fix (#746: SectionStack and ListStack became Col)`,
    );
  }
  assert.match(
    code,
    /<Text variant="title">\{title\}<\/Text>/,
    "the plan title must take the title variant",
  );
});

void test("the weekly-totals band is an optional view-model prop (#414)", () => {
  assert.match(
    code,
    /weeklyTotals\?: MealPlanDetailPageWeeklyTotals \| null;/,
    "the band's data must cross as one optional prop on the ready props, null included so hosts can pass their nullable query result straight through",
  );
  assert.match(
    code,
    /export type MealPlanDetailPageWeeklyTotalsRow = \{/,
    "band rows must be their own view-model type",
  );
  assert.match(code, /totals: MealPlanDetailPageWeeklyTotalsRow\[\];/);
  assert.match(code, /averages: MealPlanDetailPageWeeklyTotalsRow\[\];/);
  assert.match(
    index,
    /type MealPlanDetailPageWeeklyTotals,/,
    "the band's view-model type must be exported from the pages barrel index",
  );
  assert.match(index, /type MealPlanDetailPageWeeklyTotalsRow/);
});

void test("the band renders both row kinds labelled, paired per field (#414)", () => {
  assert.match(
    code,
    /weeklyTotalsBand\.length > 0 \? \(/,
    "the band section must be guarded on having at least one row",
  );
  assert.match(
    code,
    /<SectionCard title="Weekly totals">/,
    "the band must render as its own Weekly totals section",
  );
  assert.match(
    code,
    /\$\{total\.label\} · Weekly total/,
    "each field's weekly-total row label must name its kind",
  );
  assert.match(
    code,
    /· Daily average/,
    "each field's per-day-average row label must name its kind",
  );
  assert.match(
    code,
    /weeklyTotals\.averages\.find\(\(row\) => row\.label === total\.label\)/,
    "the rows must pair per field — each total followed by the average carrying the same field label",
  );
  assert.match(
    code,
    /<DetailRow key=\{row\.key\} label=\{row\.label\} value=\{row\.valueLabel\} \/>/,
    "band rows must render through DetailRow, like the goal rows",
  );
});

void test("the band is absent when weeklyTotals is omitted, null, or empty (#414)", () => {
  assert.match(
    code,
    /const weeklyTotalsBand = weeklyTotals\s+\? \[/,
    "an omitted or null prop must collapse to an empty band row list",
  );
  assert.match(
    code,
    /: \[\];/,
    "the no-prop case must produce the empty band, so the length guard above renders no section",
  );
  assert.match(stories, /export const WeeklyTotals/, "a story must exercise the populated band");
  assert.match(
    stories,
    /weeklyTotals=\{detailWeeklyTotals\}/,
    "the WeeklyTotals story must pass the band's view-model",
  );
  assert.match(stories, /totals: \[/, "the story fixture must carry weekly-total rows");
  assert.match(stories, /averages: \[/, "the story fixture must carry per-day-average rows");
});

void test("the page composes through the purpose-named layout components (#119)", () => {
  assert.match(
    code,
    /<Col gap="xxl">/,
    "the page's blocks must be children of one Col at gap xxl, whose gap owns every section separation",
  );
  assert.match(code, /<ButtonRow>/, "the action bar must compose through ButtonRow");
  assert.match(
    code,
    /<Col>/,
    "the entry rows must compose as one Col inside the Entries card (SectionCard spaces its own children; the rows own theirs)",
  );
});

void test("the week view is an optional view-model prop (#660)", () => {
  assert.match(
    code,
    /weekView\?: MealPlanDetailPageWeekView \| null;/,
    "the week view's data must cross as one optional prop on the ready props, null included",
  );
  assert.match(code, /export type MealPlanDetailPageDay = \{/);
  assert.match(code, /dailyTotals: MealPlanDetailPageWeeklyTotalsRow\[\];/);
  assert.match(code, /satietyLabel\?: string;/);
  assert.match(index, /type MealPlanDetailPageDay,/);
  assert.match(index, /type MealPlanDetailPageWeekView,/);
});

void test("the week view renders one column per supplied day, with totals below (#660)", () => {
  assert.match(code, /weekView && weekView\.days\.length > 0 \? weekView\.days : null/);
  assert.match(code, /<WeekDayColumns>/);
  assert.match(code, /<WeekDayColumn/);
  assert.match(code, /day\.dailyTotals\.map\(\(row\) => \(/);
  assert.match(code, /<DetailRow label="Satiety" value=\{day\.satietyLabel\} \/>/);
  assert.match(code, /No entries/, "a supplied empty day renders its empty-state line");
  assert.match(stories, /export const WeekView/);
  assert.match(stories, /export const NonSevenDay/);
  assert.match(stories, /export const EmptyDay/);
  assert.match(stories, /weekView=\{\{ days: weekDays \}\}/);
});

void test("the week grid truncates each day at the DS-fixed limit with a '+N more' count (#941)", () => {
  assert.match(code, /day\.entries\.slice\(0, WEEK_DAY_ENTRY_LIMIT\)/);
  assert.match(code, /const moreCount = day\.entries\.length - visibleEntries\.length;/);
  assert.match(code, /\{\.\.\.\(moreCount > 0 \? \{ moreCount \} : \{\}\)\}/);
  assert.match(
    code,
    /inDayView \? day\.entries : day\.entries\.slice/,
    "the day view renders every entry — truncation is a grid treatment",
  );
  assert.match(stories, /export const WeekViewTruncated/);
});

void test("day columns carry droppable-slot state from the day model (#941)", () => {
  assert.match(code, /isDropTarget\?: boolean;/);
  assert.match(code, /isDropActive\?: boolean;/);
  assert.match(code, /\{\.\.\.\(day\.isDropTarget \? \{ isDropTarget: true \} : \{\}\)\}/);
  assert.match(code, /\{\.\.\.\(day\.isDropActive \? \{ isDropActive: true \} : \{\}\)\}/);
});

void test("the page switches internally to the day view below the tablet breakpoint (#941, decision B)", () => {
  assert.match(code, /export const MEAL_PLAN_TABLET_BREAKPOINT = 768;/);
  assert.match(code, /windowWidth < MEAL_PLAN_TABLET_BREAKPOINT/);
  assert.match(code, /useWindowDimensions/);
  assert.match(
    code,
    /internalFocusedDayId/,
    "an internally tracked day backs the switch when the host drives no focus",
  );
  assert.match(
    code,
    /handleFocusedDayChange/,
    "day navigation reports to the host handler when present, else updates the internal day",
  );
  assert.match(index, /MEAL_PLAN_TABLET_BREAKPOINT,/);
});

void test("the month view is an optional view-model prop reusing the week day model (#954)", () => {
  assert.match(
    code,
    /monthView\?: MealPlanDetailPageMonthView \| null;/,
    "the month view's data must cross as one optional prop on the ready props, null included",
  );
  assert.match(code, /export type MealPlanDetailPageMonthView = \{/);
  assert.match(
    code,
    /weeks: MealPlanDetailPageDay\[\]\[\];/,
    "month weeks must reuse the week view's day model",
  );
  assert.match(code, /label: string;/);
  assert.match(index, /type MealPlanDetailPageMonthView,/);
});

void test("month navigation is host-owned through onMonthChange (#954)", () => {
  assert.match(code, /onMonthChange\?: \(direction: "previous" \| "next"\) => void;/);
  assert.match(code, /onMonthChange\("previous"\)/);
  assert.match(code, /onMonthChange\("next"\)/);
  assert.match(code, /accessibilityLabel="Previous month"/);
  assert.match(code, /accessibilityLabel="Next month"/);
  assert.doesNotMatch(
    code,
    /new Date|Date\.now|getMonth|setMonth/,
    "the DS never computes dates — the host owns the month model",
  );
});

void test("the month grid renders one week-row per supplied week with truncated entry titles (#954)", () => {
  assert.match(code, /monthView && monthView\.weeks\.length > 0 \? monthView\.weeks : null/);
  assert.match(code, /monthWeeks\.map\(\(week, weekIndex\) => \(/);
  assert.match(
    code,
    /day\.entries\.slice\(0, WEEK_DAY_ENTRY_LIMIT\)/,
    "month cells truncate at the week grid's DS-fixed limit",
  );
  assert.match(code, /const monthDays = monthWeeks \? monthWeeks\.flat\(\) : null;/);
  assert.match(stories, /export const MonthView/);
  assert.match(stories, /export const MonthViewSparse/);
  assert.match(stories, /export const MonthViewOverflow/);
  assert.match(stories, /monthView=\{populatedMonthView\}/);
});

void test("entries carry a resting-state border, distinct from the drop treatments (#1121)", () => {
  assert.match(
    code,
    /borderColor=\{entry\.isDropActive \? "\$primary" : "\$borderColor"\}/,
    "every full entry must carry the resting border token, switching to primary only when drop-active",
  );
  assert.match(
    code,
    /borderStyle=\{entry\.isDropTarget && !entry\.isDropActive \? "dashed" : "solid"\}/,
    "the resting border must be solid, switching to dashed only for a drop target",
  );
  assert.match(
    code,
    /borderRadius=\{tokens\.radii\.xl\}[\s\S]*?backgroundColor: "\$surface"/,
    "a meal member renders as a recipe pill — xl radius, resting border, surface background against the meal's tint",
  );
});

void test("drag handles sit to the left of the title, vertically centered with it (#1125 review)", () => {
  assert.match(
    code,
    /<Row gap="s" middle>\s*\{renderEntryDragHandle \? renderEntryDragHandle\(entry, <DragHandleView \/>\) : null\}\s*<Col grow shrink minWidth=\{0\}>\s*\{renderEntryRow\(entry\)\}/,
    "a full entry's drag handle must render in a vertically centered Row to the left of its title row — top-aligned handles did not line up with the title (Stephen, 2026-12-09)",
  );
  assert.match(
    code,
    /<Row gap="s" middle>\s*\{renderMemberDragHandle\s*\? renderMemberDragHandle\(entry, member, <DragHandleView \/>\)\s*: null\}\s*<Col grow shrink minWidth=\{0\}>/,
    "a meal member's drag handle must render in a vertically centered Row to the left of its title row",
  );
  assert.match(
    code,
    /<Row gap="xs" middle>\s*\{renderEntryDragHandle \? renderEntryDragHandle\(entry, <DragHandleView \/>\) : null\}\s*<Col grow shrink minWidth=\{0\}>\s*<Text variant="hint" numberOfLines=\{1\}/,
    "a month entry's drag handle must render in a vertically centered Row to the left of its title",
  );
});

void test("recipes render as pills and meals as tinted containers; struck subtitle segments never render (Stephen's #1125 review, 2026-12-09)", async () => {
  assert.match(
    code,
    /borderRadius=\{entry\.kind === "meal" \? tokens\.radii\.lg : tokens\.radii\.xl\}/,
    "a recipe entry must render as a pill (xl radius — a full radius on a taller box renders as a giant capsule); a meal entry takes the card radius",
  );
  assert.match(
    code,
    /entry\.kind === "meal" \|\| entry\.isDropActive\s*\? \{ backgroundColor: "\$primarySubtle" \}/,
    "a meal entry's resting background must differ from a recipe pill's (the primary subtle tint)",
  );
  assert.match(
    code,
    /function subtitleWithoutQuantityOrServings/,
    "entry subtitles must pass through the filter that drops quantity, recipe-count, and servings segments",
  );
  assert.match(
    code,
    /entry\.kind === "recipe" && onEntryQuantityChange && entry\.quantity !== undefined/,
    "a meal renders no quantity stepper — quantity editing is recipe-only",
  );
  const { MealPlanDetailPage } = await loadRuntime();
  const html = await renderToHtml(<MealPlanDetailPage {...baseProps} />);
  assert.ok(!html.includes("Qty 1"), "the struck quantity segment must not render");
  assert.ok(!html.includes("2 recipes"), "a meal's recipe count must not render");
  assert.ok(!html.includes("4 servings"), "a recipe's servings segment must not render");
  assert.ok(!html.includes("Meal ·"), "no meal kind prefix renders");
  assert.ok(!html.includes("Recipe ·"), "no recipe kind prefix renders");
});

void test("month entries are real bordered entries with drag handles, not bare titles (#1121)", () => {
  assert.match(code, /const renderMonthEntry = \(entry: MealPlanDetailPageEntry\) => \{/);
  assert.match(
    code,
    /renderEntryDragHandle \? renderEntryDragHandle\(entry, <DragHandleView \/>\) : null\}[\s\S]*?renderMonthEntry/,
    "month entries must render their drag grip through the host's entry drag-handle render prop",
  );
  assert.match(
    code,
    /visibleEntries\.map\(\(entry\) => renderMonthEntry\(entry\)\)/,
    "month cells must render each visible entry through the bordered month-entry rendering",
  );
  assert.match(stories, /export const MonthViewDraggable/);
  assert.match(stories, /renderEntryDragHandle=\{\(_entry, grip\) => <Col>\{grip\}<\/Col>\}/);
});

void test("the undo snackbar is an optional notice prop rendered through the internal Snackbar (#1016)", () => {
  assert.match(
    code,
    /undoNotice\?: MealPlanDetailPageUndoNotice \| null;/,
    "the notice must cross as one optional prop on the ready props, null included",
  );
  assert.match(code, /export type MealPlanDetailPageUndoNotice = \{/);
  assert.match(code, /message: string;/);
  assert.match(code, /actionLabel: string;/);
  assert.match(code, /actionAccessibilityLabel\?: string;/);
  assert.match(code, /dismissLabel\?: string;/);
  assert.match(code, /dismissAccessibilityLabel\?: string;/);
  assert.match(code, /onUndo\?: \(\) => void;/, "the undo callback must be declared");
  assert.match(code, /onDismiss\?: \(\) => void;/, "the dismiss callback must be declared");
  assert.match(
    index,
    /type MealPlanDetailPageUndoNotice,/,
    "the notice view-model type must be exported from the pages barrel index",
  );
  // The page renders the internal widget itself and forwards
  // the host's callbacks to it — the host never composes it.
  assert.match(code, /import \{ Snackbar \} from "\.\.\/\.\.\/widgets\/feedback\/Snackbar\.js";/);
  assert.match(code, /\{undoNotice \? \(/);
  assert.match(code, /<Snackbar/);
  assert.match(code, /message=\{undoNotice\.message\}/);
  assert.match(code, /actionLabel=\{undoNotice\.actionLabel\}/);
  assert.match(
    code,
    /\{\.\.\.\(onUndo \? \{ onAction: onUndo \} : \{\}\)\}/,
    "the snackbar action must forward onUndo",
  );
  assert.match(
    code,
    /\{\.\.\.\(onDismiss \? \{ onDismiss \} : \{\}\)\}/,
    "the snackbar dismiss must forward onDismiss",
  );
  assert.match(
    code,
    /dismissLabel=\{undoNotice\.dismissLabel \?\? "Dismiss"\}/,
    "the dismiss control defaults its label when the host omits one",
  );
  assert.match(stories, /export const UndoNotice/, "a story must exercise the notice state");
  assert.match(stories, /undoNotice=\{\{/);
  assert.match(stories, /onUndo=\{/);
  assert.match(stories, /onDismiss=\{/);
});

void test("Snackbar stays an internal widget — no package-root export (#1016)", () => {
  assert.doesNotMatch(
    rootIndex,
    /Snackbar/,
    "the package root must not export Snackbar — pages are the package's exports (#298)",
  );
  assert.doesNotMatch(index, /Snackbar/, "the pages barrel must not re-export Snackbar either");
});

void test("the picker panels and move trigger are optional props rendered through the internal widgets (#1062)", () => {
  assert.match(code, /entryPicker\?: MealPlanDetailPagePicker \| null;/);
  assert.match(code, /movePicker\?: MealPlanDetailPagePicker \| null;/);
  assert.match(code, /moveTrigger\?: MealPlanDetailPageMoveTrigger \| null;/);
  assert.match(
    code,
    /export type MealPlanDetailPagePicker = Omit<MealPlanPickerPanelProps, "open">;/,
    "the picker view-model is the panel's props minus open — presence of the prop is the open state",
  );
  assert.match(code, /export type MealPlanDetailPagePickerOption = MealPlanPickerOption;/);
  assert.match(code, /export type MealPlanDetailPageMoveTrigger = \{/);
  assert.match(code, /onPress: \(\) => void;/);
  for (const name of [
    "type MealPlanDetailPagePicker,",
    "type MealPlanDetailPagePickerOption,",
    "type MealPlanDetailPageMoveTrigger,",
  ]) {
    assert.match(index, new RegExp(name.replaceAll("/", String.raw`\/`)), `${name} must be exported from the pages barrel`);
  }
  // The page renders the internal widgets itself and forwards
  // the host's view-models to them — the host never composes
  // either widget.
  assert.match(
    code,
    /MealPlanPickerPanel,\s*type MealPlanPickerOption,\s*type MealPlanPickerPanelProps,\s*\} from "\.\.\/\.\.\/widgets\/overlays\/MealPlanPickerPanel\.js";/,
  );
  assert.match(code, /\{entryPicker \? <MealPlanPickerPanel \{\.\.\.entryPicker\} \/> : null\}/);
  assert.match(code, /\{movePicker \? <MealPlanPickerPanel \{\.\.\.movePicker\} \/> : null\}/);
  assert.match(code, /\{moveTrigger \? \(/);
  assert.match(code, /<MealPlanMoveTrigger/);
  assert.match(code, /onPress=\{moveTrigger\.onPress\}/);
  assert.match(stories, /export const EntryPicker/);
  assert.match(stories, /export const MovePicker/);
  assert.match(stories, /export const MoveTrigger/);
  assert.match(stories, /entryPicker=\{\{/);
  assert.match(stories, /movePicker=\{\{/);
  assert.match(stories, /moveTrigger=\{\{ onPress: pickerNoop \}\}/);
});

void test("the picker widgets stay internal — no package-root export (#1062)", () => {
  assert.doesNotMatch(
    rootIndex,
    /MealPlanPickerPanel|MealPlanMoveTrigger/,
    "the package root must not export the picker widgets — pages are the package's exports (#298)",
  );
  assert.doesNotMatch(
    index,
    /MealPlanPickerPanel|MealPlanMoveTrigger/,
    "the pages barrel must not re-export the picker widgets either",
  );
});

void test("entry controls are compact: inline quantity stepper beside the servings pill (#1122, as amended by Stephen's #1133 review)", () => {
  assert.match(code, /layout="inline"/, "the quantity stepper must use the inline layout");
  assert.match(code, /label="Qty"/, "the quantity stepper's visible label must be the short form");
  assert.match(
    code,
    /function MealPlanServingsPill/,
    "servings must render through the one shared pill + sheet implementation (entries and members alike)",
  );
  assert.match(
    code,
    /<Badge[\s\S]*?onPress=\{\(\) => \{\s*setOpen\(true\);/,
    "the servings pill must be the pressable Badge form, as on RecipeDetailPage",
  );
  assert.match(
    code,
    /<BottomSheet open=\{open\} onOpenChange=\{setOpen\} title=\{`Servings · \$\{title\}`\}/,
    "pressing the pill must open the BottomSheet holding the servings fields",
  );
  assert.match(code, /label="Servings to cook"/, "the sheet must hold the cook servings field");
  assert.match(code, /label="Servings to eat"/, "the sheet must hold the eat servings field");
  assert.match(
    code,
    /decreaseAccessibilityLabel=\{`Decrease Servings to cook · \$\{title\}`\}/,
    "the sheet steppers' buttons must keep the full accessible names",
  );
  assert.doesNotMatch(
    code,
    /label="Cook"|label="Eat"/,
    "servings must not render as inline Cook/Eat steppers anymore (Stephen's #1133 review supersedes them)",
  );
  assert.match(
    code,
    /<Row wrap gap="m" middle>/,
    "an entry's controls (quantity stepper + servings pill) must share one wrapping, vertically centered row (the pill is shorter than the stepper)",
  );
});

void test("servings are stated once: subtitles drop their servings segments; servings live on the pill (#1122/#1125)", () => {
  assert.match(code, /function subtitleWithoutQuantityOrServings/);
  assert.match(code, /segment\.toLowerCase\(\)\.includes\("serving"\)/);
  assert.match(code, /subtitleWithoutQuantityOrServings\(entry\.subtitle\)/);
  assert.match(code, /subtitleWithoutQuantityOrServings\(member\.subtitle\)/);
  assert.match(stories, /export const EditableFlatList/);
});

void test("editable entries render the servings pill with no duplicated servings text (#1122, #1133 review)", async () => {
  const { MealPlanDetailPage } = await loadRuntime();
  const editableMeal = {
    ...mealEntry,
    quantity: 1,
    members: [
      {
        id: "recipe:recipe-roast",
        targetId: "recipe-roast",
        href: "/recipes/recipe-roast",
        title: "Herb Roast Chicken",
        subtitle: "Servings to cook: 4 · Servings to eat: 4",
        servingsToCook: 4,
        servingsToEat: 4,
      },
    ],
  };
  const editableRecipe = {
    ...recipeEntry,
    quantity: 1,
    subtitle: "Qty 1 · Servings to cook: 4 · Servings to eat: 4",
    servingsToCook: 4,
    servingsToEat: 4,
  };
  const html = await renderToHtml(
    <MealPlanDetailPage
      {...baseProps}
      entries={[editableMeal, editableRecipe]}
      onEntryQuantityChange={() => "qty"}
      onEntryServingsChange={() => "servings"}
      onMemberServingsChange={() => "member-servings"}
    />,
  );
  assert.ok(
    !html.includes("Servings to cook: 4"),
    "the subtitle must not spell out the cook servings the pill already shows",
  );
  assert.ok(
    !html.includes("Servings to eat: 4"),
    "the subtitle must not spell out the eat servings the pill already shows",
  );
  assert.ok(
    html.includes("4 cook · 4 eat"),
    "the servings pill must show the cook/eat servings (the RecipeDetailPage pill treatment)",
  );
  assert.ok(
    html.includes('aria-label="Servings for Tomato Soup, currently 4 to cook and 4 to eat"'),
    "the entry servings pill must carry its composed accessible name",
  );
  assert.ok(
    html.includes('aria-label="Servings for Herb Roast Chicken, currently 4 to cook and 4 to eat"'),
    "the member servings pill must carry its composed accessible name",
  );
  assert.ok(
    html.includes('aria-label="Decrease Quantity · Tomato Soup"'),
    "the quantity stepper keeps its full accessible name",
  );
  assert.ok(
    !html.includes('aria-label="Decrease Quantity · Sunday Dinner"'),
    "a meal renders no quantity stepper (Stephen's #1125 review)",
  );
});

void test("month cells carry the droppable-slot state and route day selection to the day view (#954)", () => {
  assert.match(
    stories,
    /export const MonthViewDropTarget/,
    "a story must exercise the drop-target state",
  );
  assert.match(
    code,
    /const focusDays = weekDays \?\? monthDays;/,
    "day focus must resolve against the month's days for a month-only host",
  );
  assert.match(
    code,
    /handleFocusedDayChange\(day\.id\)/,
    "selecting a month cell must route through the focused-day handler into the day view",
  );
  assert.match(stories, /onMonthChange=\{noop\}/);
});

// --- Folded from MealPlanDetailPageDrag.test.tsx (#1103) ---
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

  void test("month entries run the drag-handle and drop-target render props (#1121)", async () => {
    const { MealPlanDetailPage } = await loadRuntime();
    const { createElement: h } = (await import("react")) as {
      createElement: (
        type: unknown,
        props: Record<string, unknown> | null,
        ...children: unknown[]
      ) => ReactNode;
    };
    const handleCalls: string[] = [];
    const dropCalls: string[] = [];
    const html = await renderToHtml(
      <MealPlanDetailPage
        {...baseProps}
        monthView={{ label: "October 2026", weeks: [[dayFixture]] }}
        renderEntryDragHandle={(entry: EntryFixture, grip: ReactNode) => {
          handleCalls.push(entry.id);
          return h("span", null, `MONTH-HANDLE:${entry.id}:`, grip as never);
        }}
        renderEntryDropTarget={(entry: EntryFixture, children: ReactNode) => {
          dropCalls.push(entry.id);
          return h("span", null, `MONTH-DROP:${entry.id}:`, children as never);
        }}
      />,
    );
    assert.deepEqual(
      handleCalls,
      ["entry-dinner", "entry-soup"],
      "the entry handle callback runs once per month entry, in order",
    );
    assert.deepEqual(
      dropCalls,
      ["entry-dinner", "entry-soup"],
      "the entry drop callback runs once per month entry, in order",
    );
    assert.ok(html.includes("MONTH-HANDLE:entry-soup"), "the month handle wrapper renders");
    assert.ok(html.includes("MONTH-DROP:entry-dinner"), "the month drop wrapper renders");
    assert.ok(html.includes("Tomato Soup"), "the month entry still renders its title");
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


// --- Folded from MealPlanDetailPagePicker.test.tsx (#1103) ---
{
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

}

// --- Folded from MealPlanDetailPageSnackbar.test.tsx (#1103) ---
{
  // The shared loader, render helper, and page fixtures live in
  // test/mealPlanDetailPageRuntime.ts (shared with
  // MealPlanDetailPageDrag.test.tsx).

  const baseProps = { ...mealPlanDetailBaseProps, entries: [mealPlanRecipeEntry] };

  const undoNotice = {
    message: "Deleted “Tomato Soup”",
    actionLabel: "Undo",
    actionAccessibilityLabel: "Undo the last meal plan edit",
    dismissLabel: "Dismiss",
    dismissAccessibilityLabel: "Dismiss the undo message",
  };

  void test("a supplied undo notice renders the snackbar with its message and named controls (#1016)", async () => {
    const { MealPlanDetailPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealPlanDetailPage
        {...baseProps}
        undoNotice={undoNotice}
        onUndo={() => "undo"}
        onDismiss={() => "dismiss"}
      />,
    );
    assert.ok(
      html.includes('role="status"'),
      `expected the snackbar live region in: ${html.slice(0, 600)}`,
    );
    assert.ok(html.includes("Deleted “Tomato Soup”"), "the notice message must render");
    assert.ok(
      html.includes('aria-label="Undo the last meal plan edit"'),
      "the undo control must carry its host-supplied accessible name",
    );
    assert.ok(
      html.includes('aria-label="Dismiss the undo message"'),
      "the dismiss control must carry its host-supplied accessible name",
    );
    assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
  });

  void test("no undo notice — the page renders no snackbar (#1016)", async () => {
    const { MealPlanDetailPage } = await loadRuntime();
    for (const noticeProps of [{}, { undoNotice: null }]) {
      const html = await renderToHtml(<MealPlanDetailPage {...baseProps} {...noticeProps} />);
      assert.ok(!html.includes('role="status"'), "no notice — no snackbar live region");
      assert.ok(!html.includes("Deleted"), "no notice — no snackbar message");
      assert.ok(html.includes("Tomato Soup"), "the page itself still renders its entries");
    }
  });

  void test("a notice without callbacks still renders its message; the dismiss label defaults (#1016)", async () => {
    const { MealPlanDetailPage } = await loadRuntime();
    const html = await renderToHtml(
      <MealPlanDetailPage
        {...baseProps}
        undoNotice={{ message: "Meal moved to Friday dinner.", actionLabel: "Undo" }}
      />,
    );
    assert.ok(html.includes("Meal moved to Friday dinner."));
    assert.ok(html.includes('role="status"'));
  });

}
