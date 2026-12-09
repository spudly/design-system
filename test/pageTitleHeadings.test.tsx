/**
 * Contract test for spudly/design-system#263: eight DS pages rendered
 * their standalone page title with the `subheading` Text variant, so
 * after #261 gave heading variants real web heading semantics their
 * titles were exposed as level-2 headings and the pages had no
 * level-1 heading at all — screen-reader users could not navigate to
 * the page title as the page's top heading.
 *
 * The contract now:
 * 1. All eight pages (AddRecipeMenuPage, FeedbackPage,
 *    MealDetailPage, MealPlanDetailPage, MealsHubPage, ProfilePage,
 *    ShoppingListPage, TagsPage) render their title with the
 *    `title` variant — exactly once, so no page gains a second
 *    level-1 heading — and no `subheading` usage remains in those
 *    files (their only subheading was the title). AddRecipeMenuPage
 *    was the last `heading` holdout; the #119 ai-import tranche
 *    moved it (items 6 and 7 give the move's history per page).
 * 2. While a page kept the heading form, its title kept its
 *    explicit `fontSize` xl / `fontWeight` bold overrides, so the
 *    visual rendering was unchanged (the `heading` variant's own
 *    defaults are 3xl/bold; the overrides pinned xl/bold). The
 *    `title` variant owns that xl/bold treatment (pinned against
 *    Text.tsx in the MealPlanDetailPage test below), which is
 *    what made each move rendering-neutral.
 * 3. HomePage is the pinned exception that proves the sweep is
 *    title-only: its page title was already `heading`, and its
 *    section title correctly stays `subheading` (level 2).
 * 4. Composition: MealsHubPage's plans tab renders the plan
 *    list (the former MealPlansPage, inlined at its #1145
 *    removal) under the hub's own title — the plans list's
 *    "Meal plans" heading renders at level 2, so each hub tab
 *    still exposes exactly one level-1 heading. The SSR tests
 *    below count rendered headings per tab (a source-level
 *    count cannot see the nested heading).
 * 5. Section headings sit UNDER the page title (#317): the
 *    shared SectionHeading component states its heading level
 *    explicitly — the header role at level 2 on its subheading
 *    Text — so a detail page's sections are level-2 headings
 *    beneath the title's level 1, and no page gains a second
 *    level-1 heading from its sections.
 * 6. MealPlanDetailPage is the pinned exception since #119
 *    tranche 2: its title was the `heading` variant plus xl/bold
 *    styling overrides — the overrides are exactly what #119 bans
 *    in pages — so the title now takes Text's `title` variant,
 *    which IS xl bold at heading level 1. Rendering and heading
 *    semantics are unchanged; the size/weight are owned by the
 *    variant (pinned against Text.tsx below) instead of the page.
 * 7. The #119 meals & planning tranche applies the same move to
 *    MealDetailPage, MealsHubPage, ShoppingListPage, and
 *    TagsPage: their titles take the `title` variant (exactly
 *    once; no `heading` or `subheading` usage remains), so the
 *    SSR composition contract under 4 is unchanged — each hub
 *    tab still exposes exactly one level-1 heading.
 *    FeedbackPage and ProfilePage joined it in the #119 auth
 *    tranche: same shape (heading + xl/bold overrides), same move
 *    to the `title` variant, pinned by their own test below.
 *    AddRecipeMenuPage joined it in the #119 ai-import tranche,
 *    on the same terms (its dedicated test below).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "./sourceRead.js";
import { loadSsrCore, renderSsr, type TypedSsrRuntime } from "./ssrRuntime.js";

// The #119 meals & planning tranche's pages: their titles moved
// to the `title` variant (the MealPlanDetailPage pattern, item 6).
const TITLE_VARIANT_PAGES = ["MealDetailPage", "ShoppingListPage", "TagsPage"];
function countOccurrences(code: string, needle: string) {
  return code.split(needle).length - 1;
}
function assertTitleVariant(page: string, code: string) {
  assert.equal(
    countOccurrences(code, 'variant="title"'),
    1,
    `${page} must render exactly one title-variant Text (its title)`,
  );
  assert.equal(
    countOccurrences(code, 'variant="heading"'),
    0,
    `${page}'s title must not use the heading variant (its 3xl default is not the app's title size)`,
  );
  assert.equal(
    countOccurrences(code, 'variant="subheading"'),
    0,
    `${page} must not keep a subheading usage`,
  );
}
function assertTitleVariantForPages(pages: string[]) {
  for (const page of pages) {
    assertTitleVariant(page, readCode(`src/pages/eciperay/${page}.tsx`));
  }
}
void test("AddRecipeMenuPage's title takes the title variant — xl bold at level 1 (#263, #119)", () => {
  assertTitleVariant("AddRecipeMenuPage", readCode("src/pages/eciperay/AddRecipeMenuPage.tsx"));
});
void test("the #119 meals tranche's page titles take the title variant — xl bold at level 1 (#263, #119)", () => {
  assertTitleVariantForPages(TITLE_VARIANT_PAGES);
});
void test("MealPlanDetailPage's title takes the title variant — xl bold at level 1 (#263, #119)", () => {
  const code = readCode("src/pages/eciperay/MealPlanDetailPage.tsx");
  assert.equal(
    countOccurrences(code, 'variant="title"'),
    1,
    "MealPlanDetailPage must render exactly one title-variant Text (its title)",
  );
  assert.equal(
    countOccurrences(code, 'variant="heading"'),
    0,
    "MealPlanDetailPage's title must not use the heading variant (its 3xl default is not the app's title size)",
  );
  assert.equal(
    countOccurrences(code, 'variant="subheading"'),
    0,
    "MealPlanDetailPage must not keep a subheading usage",
  );
  const text = readCode("src/widgets/data/Text.tsx");
  assert.match(
    text,
    /title: \{\s+fontSize: tokens\.typography\.fontSize\.xl,\s+fontWeight: "\$4",\s+fontFamily: "\$display",\s+\}/,
    "Text's title variant must carry the xl/bold treatment the page title rendered with",
  );
});
void test("FeedbackPage and ProfilePage titles take the title variant — xl bold at level 1 (#263, #119)", () => {
  assertTitleVariantForPages(["FeedbackPage", "ProfilePage"]);
});
void test("SectionHeading is a level-2 heading under the page title (#317)", () => {
  const code = readCode("src/widgets/content/SectionHeading.tsx");
  assert.match(
    code,
    /<Text\s+variant="subheading"\s+accessibilityRole="header"\s+aria-level=\{2\}\s*>/,
    "SectionHeading must state the header role at level 2 explicitly (#317)",
  );
  assert.doesNotMatch(
    code,
    /aria-level=\{1\}/,
    "SectionHeading must never render at level 1 — that is the page title's level (#263)",
  );
});
void test("HomePage stays the exception: heading title, subheading section title (#263)", () => {
  const code = readCode("src/pages/eciperay/HomePage.tsx");
  assert.equal(
    countOccurrences(code, 'variant="heading"'),
    1,
    "HomePage must keep exactly one heading-variant Text (its page title)",
  );
  assert.ok(
    countOccurrences(code, 'variant="subheading"') >= 1,
    "HomePage's section title must stay subheading (a genuine level-2 usage)",
  );
});
void test("MealsHubPage's title takes the title variant and its plans heading sits at level 2 (#263, #1145)", () => {
  const hubCode = readCode("src/pages/eciperay/MealsHubPage.tsx");
  assert.equal(
    countOccurrences(hubCode, 'variant="title"'),
    1,
    "MealsHubPage must render exactly one title-variant Text (its title)",
  );
  assert.equal(
    countOccurrences(hubCode, 'variant="subheading"'),
    0,
    "MealsHubPage must not keep a subheading usage",
  );
  // The plans list lives in MealsHubPlansSection (#1145: split
  // out of MealsHubPage for the max-lines limit at the
  // MealPlansPage removal), so its heading is read from that
  // module — the composed screen's heading structure is unchanged.
  const sectionCode = readCode("src/pages/eciperay/MealsHubPlansSection.tsx");
  assert.match(
    sectionCode,
    /<Text variant="heading" aria-level=\{2\}>/,
    "the inlined plans list's title must render at heading level 2 under the hub title",
  );
});

// Runtime imports are lazy (inside the SSR tests) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time.
type Runtime = TypedSsrRuntime<{
  MealsHubPage: import("react").ComponentType<Record<string, unknown>>;
}>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    // The pages barrel is not Node-importable (some pages import
    // react-native), so the page under test is loaded from its
    // own module — a plain component composition.
    const hubModule = (await import("../dist/pages/eciperay/MealsHubPage.js")) as Record<
      string,
      unknown
    >;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as Runtime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      MealsHubPage: hubModule.MealsHubPage as Runtime["MealsHubPage"],
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

// [{ level, text }] for every rendered heading, in document order.
function renderedHeadings(html: string) {
  const headings: { level: number | null; text: string }[] = [];
  const pattern = /<[a-zA-Z][^>]*role="heading"[^>]*>([^<]*)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const tag = match[0].slice(0, match[0].indexOf(">") + 1);
    const level = /aria-level="(\d)"/.exec(tag);
    headings.push({
      level: level ? Number(level[1]) : null,
      text: match[1].trim(),
    });
  }
  return headings;
}
const noop = () => null;
const hubPlan = {
  id: "plan-1",
  title: "Weeknight plan",
};
function hubProps(MealsHubPage: Runtime["MealsHubPage"], activeTab: string) {
  return (
    <MealsHubPage
      activeTab={activeTab}
      onSelectTab={noop}
      meals={[]}
      plans={[hubPlan]}
      loading={false}
      onCreateMeal={noop}
      onCreatePlan={noop}
      onMealPress={noop}
      onPlanPress={noop}
      onDeleteMeal={noop}
      onDeletePlan={noop}
    />
  );
}
void test("SSR: each MealsHubPage tab renders exactly one level-1 heading (#263)", async () => {
  const { MealsHubPage } = await loadRuntime();
  for (const tab of ["meals", "plans"]) {
    const html = await renderToHtml(hubProps(MealsHubPage, tab));
    const headings = renderedHeadings(html);
    assert.deepEqual(
      headings.filter((h) => h.level === 1).map((h) => h.text),
      ["Meals"],
      `${tab} tab must expose only the hub title as a level-1 heading`,
    );
  }
  const plansHtml = await renderToHtml(hubProps(MealsHubPage, "plans"));
  assert.deepEqual(
    renderedHeadings(plansHtml).find((h) => h.text === "Meal plans"),
    {
      level: 2,
      text: "Meal plans",
    },
    "the plans list title must render at level 2 in the plans tab",
  );
});
