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
 * 4. Composition: MealsHubPage renders MealPlansPage inside its
 *    plans tab, under the hub's own title — the one page-in-page
 *    composition in the DS. MealPlansPage therefore takes a
 *    `titleLevel` prop: standalone it defaults to level 1, and
 *    MealsHubPage passes 2 for the nested render, so each hub tab
 *    still exposes exactly one level-1 heading. The SSR tests below
 *    count rendered headings per tab (a source-level count cannot
 *    see the nested heading).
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
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function readCode(rel: string) {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

// The #119 meals & planning tranche's pages: their titles moved
// to the `title` variant (the MealPlanDetailPage pattern, item 6).
const TITLE_VARIANT_PAGES = ["MealDetailPage", "MealsHubPage", "ShoppingListPage", "TagsPage"];
function countOccurrences(code: string, needle: string) {
  return code.split(needle).length - 1;
}
void test("AddRecipeMenuPage's title takes the title variant — xl bold at level 1 (#263, #119)", () => {
  const code = readCode("src/pages/eciperay/AddRecipeMenuPage.tsx");
  assert.equal(
    countOccurrences(code, 'variant="title"'),
    1,
    "AddRecipeMenuPage must render exactly one title-variant Text (its title)",
  );
  assert.equal(
    countOccurrences(code, 'variant="heading"'),
    0,
    "AddRecipeMenuPage's title must not use the heading variant (its 3xl default is not the app's title size)",
  );
  assert.equal(
    countOccurrences(code, 'variant="subheading"'),
    0,
    "AddRecipeMenuPage must not keep a subheading usage",
  );
});
void test("the #119 meals tranche's page titles take the title variant — xl bold at level 1 (#263, #119)", () => {
  for (const page of TITLE_VARIANT_PAGES) {
    const code = readCode(`src/pages/eciperay/${page}.tsx`);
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
  for (const page of ["FeedbackPage", "ProfilePage"]) {
    const code = readCode(`src/pages/eciperay/${page}.tsx`);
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
void test("the MealsHub composition demotes the nested MealPlansPage title (#263)", () => {
  const plansCode = readCode("src/pages/eciperay/MealPlansPage.tsx");
  assert.match(
    plansCode,
    /titleLevel\?:\s*1 \| 2/,
    "MealPlansPage must accept an optional titleLevel prop",
  );
  assert.match(
    plansCode,
    /<Text variant="heading" aria-level=\{titleLevel\}>/,
    "MealPlansPage's title must forward titleLevel as the heading level",
  );
  const hubCode = readCode("src/pages/eciperay/MealsHubPage.tsx");
  assert.match(
    hubCode,
    /<MealPlansPage[\s\S]*?titleLevel=\{2\}/,
    "MealsHubPage must render its nested MealPlansPage with titleLevel 2",
  );
});

// Runtime imports are lazy (inside the SSR tests) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time.
type Runtime = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: import("react").ComponentType<{
    config?: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  MealPlansPage: import("react").ComponentType<Record<string, unknown>>;
  MealsHubPage: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const tamaguiModule: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    // The pages barrel is not Node-importable (some pages import
    // react-native), so the two pages under test are loaded from
    // their own modules — both are plain component compositions.
    const plansModule: Record<string, unknown> =
      await import("../dist/pages/eciperay/MealPlansPage.js") as Record<string, unknown>;
    const hubModule: Record<string, unknown> =
      await import("../dist/pages/eciperay/MealsHubPage.js") as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as Runtime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      MealPlansPage: plansModule.MealPlansPage as Runtime["MealPlansPage"],
      MealsHubPage: hubModule.MealsHubPage as Runtime["MealsHubPage"],
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {element}
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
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
    "the nested MealPlansPage title must render at level 2 in the plans tab",
  );
});
void test("SSR: standalone MealPlansPage keeps its title at level 1 (#263)", async () => {
  const { MealPlansPage } = await loadRuntime();
  const html = await renderToHtml(
    <MealPlansPage plans={[hubPlan]} loading={false} onPlanPress={noop} onCreatePlan={noop} />,
  );
  assert.deepEqual(
    renderedHeadings(html).find((h) => h.text === "Meal plans"),
    {
      level: 1,
      text: "Meal plans",
    },
    "the standalone MealPlansPage title must render at level 1",
  );
});
