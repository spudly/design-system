/**
 * Tests for MealDetailPage (#1032 tranche 9): Eciperay's meal
 * detail page — a plain function, called directly with its
 * element tree inspected, and SSR-rendered. Fixtures are the
 * stories' mealDetailFixture (its third member carries the
 * unavailable state). The loading case is already rendered by
 * MealsHubPage's suite, so here loading is pinned at the
 * element-tree level only; the focus is the ready layout the
 * steps file describes.
 *
 * The pins: title, notes, and nutrition in order (the two
 * hint lines omitted cleanly when absent), Cook meal / Edit
 * as href links (#248 — navigation crosses as hrefs), member
 * rows as ListItem links in host order with the unavailable
 * member disabled and suffixed, and the direct-ingredients
 * section rendered only for a non-empty list (#440).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findAllByType, findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/MealDetailPage.js")) as Record<
      string,
      unknown
    >;
    const fixtureModule = (await import(
      "../../../dist/pages/shared/fixtures/mealDetailFixture.js"
    )) as Record<string, unknown>;
    return {
      MealDetailPage: pageModule.MealDetailPage,
      mealDetailFixture: fixtureModule.mealDetailFixture,
    };
  });
}

type PageComponent = (props: Record<string, unknown>) => unknown;
type Fixture = {
  title: string;
  notes: string;
  nutritionLabel: string;
  members: Record<string, unknown>[];
  ingredients: Record<string, unknown>[];
};

const COOK_HREF = "/meals/sunday-chicken-dinner/cook";
const EDIT_HREF = "/meals/sunday-chicken-dinner/edit";

async function fixtureProps(extra: Record<string, unknown> = {}) {
  const runtime = await loadRuntime();
  const fixture = runtime.mealDetailFixture as Fixture;
  return {
    runtime,
    props: {
      title: fixture.title,
      notes: fixture.notes,
      nutritionLabel: fixture.nutritionLabel,
      members: fixture.members,
      cookHref: COOK_HREF,
      editHref: EDIT_HREF,
      ...extra,
    },
  };
}

void test("MealDetailPage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.MealDetailPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /MealDetailPage/);
  assert.match(types, /type MealDetailPageProps/);
  assert.match(types, /type MealDetailPageMember/);
});

void test("the ready layout: title, notes, nutrition, then the Cook/Edit links in order", async () => {
  const { runtime, props } = await fixtureProps();
  const Page = runtime.MealDetailPage as PageComponent;
  const tree = Page(props);
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => [element.props.variant, element.props.children]);
  assert.deepEqual(texts.slice(0, 3), [
    ["title", "Sunday Chicken Dinner"],
    ["hint", "The kids asked for the Tuscan chicken again."],
    ["hint", "1,240 cal · 82g protein"],
  ]);
  const buttons = findAllByType(tree, runtime.Button);
  assert.deepEqual(
    buttons.map((button) => [button.props.children, button.props.href, button.props.variant]),
    [
      ["Cook meal", COOK_HREF, undefined],
      ["Edit", EDIT_HREF, "secondary"],
    ],
    "the actions navigate by href (#248), Cook first, Edit secondary",
  );
  for (const button of buttons) {
    assert.equal(button.props.onPress, undefined, "no press callbacks — the actions are links");
  }
});

void test("omitting notes and nutrition drops both hint lines with nothing in their place", async () => {
  const { runtime, props } = await fixtureProps();
  const Page = runtime.MealDetailPage as PageComponent;
  const rest = {
    title: props.title,
    members: props.members,
    cookHref: props.cookHref,
    editHref: props.editHref,
  };
  const tree = Page(rest);
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.deepEqual(texts, ["Sunday Chicken Dinner"], "only the title text remains above the actions");
});

void test("member rows render as links in host order; the unavailable member is disabled and suffixed", async () => {
  const { runtime, props } = await fixtureProps();
  const Page = runtime.MealDetailPage as PageComponent;
  const tree = Page(props);
  const sections = findAllByType(tree, runtime.SectionCard);
  assert.equal(sections[0]?.props.title, "Recipes", "the members sit in the Recipes section");
  const rows = findAllByType(tree, runtime.ListItem);
  assert.deepEqual(
    rows.map((row) => [row.props.title, row.props.subtitle, row.props.href]),
    [
      ["Creamy Tuscan Garlic Chicken", "6 servings · 640 cal · 42g protein · satiety 74", "/recipes/tuscan-chicken"],
      ["Fudgy Brownies", "12 servings · 310 cal · 4g protein · satiety 38", "/recipes/fudgy-brownies"],
      ["Arroz con Pollo", "8 servings", "/recipes/arroz-con-pollo"],
    ],
    "each member renders its pre-composed subtitle and host href in order",
  );
  assert.equal(rows[0]?.props.isDisabled, undefined, "an available member carries no disabled state");
  assert.equal(rows[2]?.props.isDisabled, true, "the unavailable member's row does not press");
  assert.equal(rows[2]?.props.titleSuffix, " (unavailable)", "and gains the unavailable suffix");
});

void test("the direct-ingredients section renders only for a non-empty list, as plain rows (#440)", async () => {
  const { runtime, props } = await fixtureProps();
  const fixture = runtime.mealDetailFixture as Fixture;
  const Page = runtime.MealDetailPage as PageComponent;
  const bare = Page(props);
  assert.equal(findAllByType(bare, runtime.MarkableRow).length, 0, "no ingredients, no rows");
  assert.equal(findAllByType(bare, runtime.SectionCard).length, 1, "and no Ingredients section");

  const withIngredients = Page({ ...props, ingredients: fixture.ingredients });
  const sections = findAllByType(withIngredients, runtime.SectionCard);
  assert.deepEqual(
    sections.map((section) => section.props.title),
    ["Recipes", "Ingredients"],
    "the Ingredients section follows Recipes",
  );
  const rows = findAllByType(withIngredients, runtime.MarkableRow);
  assert.deepEqual(
    rows.map((row) => [row.props.label, row.props.subtitle, row.props.href]),
    [
      ["Olive oil", "2 tbsp · 240 cal", undefined],
      ["Parmesan", "1/2 cup · 210 cal · 19g protein", undefined],
    ],
    "direct ingredients are plain rows — no href, never a link-shaped row without a link",
  );

  const empty = Page({ ...props, ingredients: [] });
  assert.equal(findAllByType(empty, runtime.SectionCard).length, 1, "an empty list omits the section");
});

void test("loading renders the skeleton layout: bones, inert actions, three dummy rows, no real content", async () => {
  const { runtime, props } = await fixtureProps();
  const Page = runtime.MealDetailPage as PageComponent;
  const tree = Page({ ...props, loading: true });
  const skeletons = findAllByType(tree, runtime.TextSkeleton);
  assert.deepEqual(
    skeletons.map((bone) => [bone.props.size, bone.props.lines]),
    [
      ["2xl", 1],
      ["sm", 2],
    ],
    "a title bone and two meta-line bones mirror the ready header",
  );
  const rows = findAllByType(tree, runtime.ListItem);
  assert.equal(rows.length, 3, "exactly three dummy member rows");
  assert.ok(rows.every((row) => row.props.loading === true), "each dummy row is in ListItem's loading state");
  const buttons = findAllByType(tree, runtime.Button);
  assert.deepEqual(
    buttons.map((button) => button.props.children),
    ["Cook meal", "Edit"],
    "the action row renders as inert skeleton buttons",
  );
  assert.ok(buttons.every((button) => button.props.href === undefined), "the skeleton actions link nowhere");
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(!texts.includes("Sunday Chicken Dinner"), "no real meal content renders while loading");
  assert.equal(findAllByType(tree, runtime.SectionCard).length, 1, "no Ingredients section while loading");
});

void test("SSR: the ready page renders the meal, its members as links, and the unavailable suffix", async () => {
  const { runtime, props } = await fixtureProps();
  const Page = runtime.MealDetailPage as PageComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(React.createElement(Page, props));
  for (const text of [
    "Sunday Chicken Dinner",
    "The kids asked for the Tuscan chicken again.",
    "1,240 cal · 82g protein",
    "Creamy Tuscan Garlic Chicken",
    "Fudgy Brownies",
    "Arroz con Pollo",
    "(unavailable)",
    "Recipes",
  ]) {
    assert.ok(html.includes(text), `the page renders "${text}"`);
  }
  assert.ok(html.includes(`href="${COOK_HREF}"`), "Cook meal renders as a link");
  assert.ok(html.includes(`href="${EDIT_HREF}"`), "Edit renders as a link");
  assert.ok(html.includes('href="/recipes/tuscan-chicken"'), "available members render as links");
  const chicken = html.indexOf("Creamy Tuscan Garlic Chicken");
  const brownies = html.indexOf("Fudgy Brownies");
  assert.ok(chicken !== -1 && brownies !== -1 && chicken < brownies, "members render in host order");
});
