/**
 * Contract test for MealPlansPage (spudly/design-system#49).
 *
 * MealPlansPage is the design-system port of the Eciperay app's
 * meal plan list — the "Meal plans" tab of its Meals hub
 * (MealsHubView in spudly/eciperay packages/app) — and its
 * structure is the contract this test guards in source:
 * 1. The shell is the scrolling ScreenContainer with no FlatList:
 *    the app fetches the whole plan list at once and renders it
 *    unpaginated in a scroll view, so RecipesPage's bounded-list
 *    structure (#188) does not apply — a FlatList here would be a
 *    structure the app screen never had.
 * 2. The view-model and navigation contract matches the
 *    component's contract: plan items in ({id, href, title,
 *    subtitle}) — the row navigates, so it is a link (#248) —
 *    with the create destination (createHref) and the row
 *    delete callback (onPlanDelete) optional.
 * 3. Optional actions omit cleanly: the create button renders
 *    only when its href is provided and the per-row Delete only
 *    when its callback is provided (the RecipesPage
 *    optional-prop idiom), so a read-only consumer gets a clean
 *    list.
 * 4. The states follow the app: loading swaps the content for the
 *    spinner (checked before the empty/list branches — the app
 *    replaces its content while loading), and the empty state is
 *    the app's "No meal plans yet." message.
 * 5. There is deliberately no app-content render slot: the audit
 *    recorded in the component header found no app-rendered
 *    content inside the app's list rows. This test pins the
 *    absence so a slot is added by a conscious contract change
 *    (with the cook-log reasoning revisited), not by drift.
 * 6. The component is exported from the pages barrel index, and
 *    stories exercise the Default, Empty, Loading, and
 *    no-actions states so Chromatic captures them.
 * 7. The page carries no styling of its own (#119, tranche 2):
 *    the plan row is the generic CardRow widget in its link form
 *    (its card layout, link area, and action treatment live
 *    there — pinned in src/widgets/layout/CardRow.test.ts; the page supplies
 *    the plan's href, the Delete label, and the danger tone as
 *    content), the list stacks in a Col at gap s,
 *    the loading block centers its spinner in a Center, and the
 *    page renders no layout primitives and sets no styling props.
 *
 * This is a source scan, not a render test: the repo has no JS
 * renderer for these components (Chromatic screenshots in CI),
 * and the invariant is a per-literal property of the source (same
 * rationale as the recipesPageBoundedList block in src/pages/eciperay/RecipesPage.test.ts). Comments
 * are stripped before scanning so prose cannot satisfy — or, for
 * the no-slot pin, accidentally trip — the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

const source = readRepoFile("src/pages/eciperay/MealPlansPage.tsx");
const stories = readRepoFile("src/pages/eciperay/MealPlansPage.stories.tsx");
const index = readRepoFile("src/pages/index.ts");

// Strip block and line comments so documented patterns in prose
// cannot pass the scan.
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("MealPlansPage source is readable and non-trivial", () => {
  assert.ok(code.length > 1000, "expected the full MealPlansPage source");
  assert.match(code, /export function MealPlansPage/);
});

void test("the shell is the scrolling ScreenContainer, with no FlatList", () => {
  assert.match(
    code,
    /<ScreenContainer>/,
    "MealPlansPage must render the default (scrolling) ScreenContainer shell",
  );
  assert.doesNotMatch(
    code,
    /<FlatList/,
    "the app's plan list is unpaginated and unvirtualized — a FlatList would invent structure it never had",
  );
  assert.doesNotMatch(
    code,
    /scrollable=\{false\}/,
    "the shell must scroll, mirroring the app's ScreenScroll",
  );
});

void test("the view-model and navigation contract matches the declared props", () => {
  assert.match(code, /plans: MealPlansPageItem\[\];/);
  assert.match(code, /createHref\?: string;/);
  assert.match(code, /onPlanDelete\?: \(planId: string\) => void;/);
  assert.match(
    code,
    /<CardRow[\s\S]*?href=\{plan\.href\}/,
    "rows must render through CardRow in its link form, carrying the plan's href (#248; the link rendering itself is pinned in src/widgets/layout/CardRow.test.ts)",
  );
  assert.match(
    code,
    /onPlanDelete\(plan\.id\)/,
    "row deletes must fire onPlanDelete with the row's plan id",
  );
  assert.doesNotMatch(
    code,
    /onPlanPress|onCreatePlan/,
    "rows and the create action navigate — #248 leaves no press callbacks behind",
  );
});

void test("optional actions render only when their props are provided", () => {
  assert.match(
    code,
    /\{createHref \? <Button href=\{createHref\}>/,
    "the create button must be guarded by the createHref prop, in Button's href form (#248)",
  );
  assert.match(
    code,
    /<CardRow/,
    "rows must render through the CardRow widget, whose action renders only when its label and callback are wired (pinned in src/widgets/layout/CardRow.test.ts)",
  );
  assert.match(
    code,
    /onPlanDelete\s*\?\s*\{\s*onActionPress/,
    "the row's action wiring must exist only when onPlanDelete is provided",
  );
});

void test("loading swaps content before the empty and list branches", () => {
  const loadingAt = code.indexOf("{loading ? (");
  const emptyAt = code.indexOf("plans.length === 0");
  const listAt = code.indexOf("plans.map");
  assert.ok(loadingAt !== -1, "the loading branch must key off loading");
  assert.ok(emptyAt > loadingAt, "the empty branch must follow the loading branch");
  assert.ok(listAt > emptyAt, "the list branch must follow the empty branch");
  assert.match(
    code,
    /<CardRow[\s\S]*?loading/,
    "loading must render skeleton CardRows (#278 tranche 4)",
  );
  assert.ok(!code.includes("Spinner"), "loading renders skeletons, not a Spinner (#278)");
  assert.match(
    code,
    /<EmptyState title="No meal plans yet\." \/>/,
    'the empty state must be the app\'s "No meal plans yet." message',
  );
});

void test("there is deliberately no app-content render slot", () => {
  assert.doesNotMatch(
    code,
    /render\w+\?: \(.*\) => ReactNode/,
    "a render slot must be a conscious contract change (see the header audit), not drift",
  );
  assert.doesNotMatch(
    code,
    /ReactNode/,
    "MealPlansPage takes no ReactNode props — all content is DS-rendered from view-models",
  );
});

void test("the component is exported from the pages barrel index", () => {
  assert.match(index, /MealPlansPage/);
  assert.match(index, /type MealPlansPageProps/);
  assert.match(index, /from "\.\/eciperay\/MealPlansPage\.js"/);
});

void test("stories exercise the default, empty, loading, and no-actions states", () => {
  for (const name of ["Default", "Empty", "Loading", "NoActions"]) {
    assert.match(
      stories,
      new RegExp(`export const ${name}`),
      `MealPlansPage.stories.tsx must export a ${name} story`,
    );
  }
});

void test("the page carries no styling of its own (#119)", () => {
  for (const banned of [
    "XStack",
    "YStack",
    "style={",
    "className",
    "fontSize=",
    "fontWeight=",
    "color=",
    "backgroundColor=",
    "marginBottom",
    "paddingBottom",
    "paddingBlockEnd",
    "alignSelf",
    "cursor=",
    "spacing=",
    "spaceBefore",
  ]) {
    assert.ok(
      !code.includes(banned),
      `MealPlansPage must not contain "${banned}" — layout and text treatments live in CardRow / Col / Text since the #119 tranche-2 fix (#746: CardStack became a Col at gap s)`,
    );
  }
  assert.match(code, /<Col gap="s">/, "the plan list must stack in a Col at gap s (#746)");
  assert.match(
    code,
    /LOADING_PLAN_KEYS\.map/,
    "the loading block must render its dummy skeleton rows from the frozen key constant (#278 tranche 4)",
  );
});

void test("T4 SSR: loading MealPlansPage and HomePage render skeleton rows, frames intact", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones, loadPages } = skeletonLoading;
  await loadRuntime();
  const { MealPlansPage, HomePage } = await loadPages();
  const plans = await renderToHtml(
    <MealPlansPage
      plans={[
        {
          id: "p1",
          href: "/plans/secret",
          title: "Secret Plan",
          subtitle: "Secret meta",
        },
      ]}
      loading={true}
      createHref="/plans/new"
      onPlanDelete={noop}
    />,
  );
  assert.equal(hiddenBones(plans), 9, "3 dummy CardRows x (title + 2-line subtitle) bones");
  assert.ok(!plans.includes("Secret Plan"), "a loading MealPlansPage shows no real plan titles");
  assert.ok(plans.includes("Meal plans"), "the page heading stays rendered while loading");
  assert.ok(plans.includes("New meal plan"), "the create action stays rendered while loading");
  assert.match(plans, /aria-busy/, "a loading MealPlansPage marks its list busy");
  const plansIdle = await renderToHtml(
    <MealPlansPage
      plans={[
        {
          id: "p1",
          href: "/plans/secret",
          title: "Secret Plan",
          subtitle: "Secret meta",
        },
      ]}
      loading={false}
      createHref="/plans/new"
      onPlanDelete={noop}
    />,
  );
  assert.equal(hiddenBones(plansIdle), 0, "a non-loading MealPlansPage renders no bones");
  assert.ok(plansIdle.includes("Secret Plan"), "a non-loading MealPlansPage renders its plans");
  const home = await renderToHtml(
    <HomePage
      title="Home"
      subtitle="Welcome back"
      browseLabel="Browse recipes"
      addLabel="Add a recipe"
      sharedWithMeLabel="Shared with me"
      recipesTitle="Recently viewed"
      emptyMessage="Nothing here yet"
      recipes={[
        {
          id: "r1",
          href: "/recipes/r1",
          title: "Recipe One",
        },
      ]}
      loading={true}
      browseHref="/recipes"
      addHref="/recipes/new"
      sharedWithMeHref="/shared-with-me"
    />,
  );
  assert.equal(hiddenBones(home), 6, "3 dummy rows x (title + subtitle) bones");
  assert.ok(home.includes("Browse recipes"), "the frame actions stay rendered while loading");
  assert.ok(home.includes("Recently viewed"), "the section heading stays rendered while loading");
});
