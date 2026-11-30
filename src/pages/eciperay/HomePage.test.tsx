/**
 * Contract test for HomePage's shared recipe rows (#657).
 *
 * Stephen's requirement (2026-11-15): Home's recently-viewed
 * cards are the exact same rows RecipesPage renders — the shared
 * RecipeRow composition (recipeRow.tsx) — with the star rating
 * as the log-cook control (Stephen's 2026-10-24 ruling: Delete
 * removed from list rows, no "Log cook" text button). The
 * `renderRecipeRow` slot is removed; the host supplies item
 * data, hrefs, and `onLogCookPress` only.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 6b: the shared RecipeRow is called directly and its
 * element tree inspected (the MediaRow it composes and the
 * RatingStars log-cook control it wires), HomePage's own tree
 * is checked for RecipeRow elements carrying the host's items
 * and callback, and the SSR tests render the built page and
 * pin what a row actually shows. The former type-alias pins
 * (HomePageRecipe / RecipesPageItem) were deleted: prop shape
 * is enforced by the TypeScript build (Stephen, 2026-11-20).
 * RecipesPage rendering this same row component is pinned by
 * RecipesPage's own contract tests.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

const onLogCookPress = () => { /* noop */ };

type TestElement = { type: unknown; props: Record<string, unknown> };
type TestComponent = (props: Record<string, unknown>) => TestElement;
type TestRuntime = {
  React: {
    createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
  };
  renderToString: (element: unknown) => string;
  TamaguiProvider: unknown;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: unknown;
  fixtureVoice: unknown;
  HomePage: TestComponent;
};
type RowRuntime = TestRuntime & {
  RecipeRow: TestComponent;
  MediaRow: unknown;
  RatingStars: unknown;
  RatingForm: unknown;
};

// Collect, in document order, every element in a tree whose
// type is the given component.
function findAllByType(node: unknown, type: unknown, out: TestElement[] = []): TestElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByType(child, type, out);
    return out;
  }
  const element = node as TestElement;
  if (element.type === type) out.push(element);
  findAllByType(element.props.children, type, out);
  return out;
}

async function loadRow(): Promise<RowRuntime> {
  const runtime = await loadRuntime();
  const rowModule = (await import("../../../dist/pages/shared/recipeRow.js")) as Record<string, unknown>;
  const mediaRow = (await import("../../../dist/widgets/data/MediaRow.js")) as Record<string, unknown>;
  const formWidgets = (await import("../../../dist/widgets/form/RatingStars.js")) as Record<string, unknown>;
  const ratingForm = (await import("../../../dist/widgets/form/RatingForm.js")) as Record<string, unknown>;
  return {
    ...runtime,
    RecipeRow: rowModule.RecipeRow as TestComponent,
    MediaRow: mediaRow.MediaRow,
    RatingStars: formWidgets.RatingStars,
    RatingForm: ratingForm.RatingForm,
  };
}

void test("HomePage renders the shared RecipeRow for each recipe, forwarding items and the log-cook callback (#657)", async () => {
  const { HomePage, RecipeRow } = await loadRow();
  const tree = HomePage({
    title: "Home",
    subtitle: "Welcome back",
    browseLabel: "Browse recipes",
    addLabel: "Add a recipe",
    sharedWithMeLabel: "Shared with me",
    recipesTitle: "Recently viewed",
    emptyMessage: "Nothing here yet",
    browseHref: "/recipes",
    addHref: "/recipes/new",
    sharedWithMeHref: "/shared-with-me",
    recipes: RECIPES,
    onLogCookPress,
  });
  const rows = findAllByType(tree, RecipeRow);
  assert.equal(rows.length, RECIPES.length, "one shared row per recipe — no render slot remains");
  assert.deepEqual(
    rows.map((r) => r.props.item),
    RECIPES,
    "the host's item data crosses unchanged",
  );
  for (const row of rows) {
    assert.equal(row.props.onLogCookPress, onLogCookPress, "the host's log-cook callback crosses");
  }
});

void test("the shared row wires the stars to onLogCookPress with the item id (#657)", async () => {
  const { RecipeRow, MediaRow, RatingStars } = await loadRow();
  const logged: string[] = [];
  const tree = RecipeRow({
    item: RECIPES[0],
    onLogCookPress: (id: string) => logged.push(id),
  });
  assert.equal(tree.type, MediaRow, "the row composes the shared MediaRow");
  assert.equal(tree.props.href, "/recipes/r1");
  assert.equal(tree.props.title, "Tuscan Chicken");
  const stars = tree.props.subtitleAction as TestElement;
  assert.equal(stars.type, RatingStars, "the log-cook control is the RatingStars composition");
  assert.equal(
    stars.props.accessibilityLabel,
    "Log a cook of Tuscan Chicken, rated 4 out of 5 stars",
  );
  (stars.props.onPress as () => void)();
  assert.deepEqual(logged, ["r1"], "pressing the stars logs a cook for the item's id");
  const unrated = RecipeRow({ item: RECIPES[1], onLogCookPress: () => { /* noop */ } });
  assert.equal(
    (unrated.props.subtitleAction as TestElement).props.accessibilityLabel,
    "Log a cook of Fudgy Brownies",
    "an unrated recipe's icon-only star carries the plain log-cook label",
  );
});

void test("the shared row renders no log-cook control when the host omits the callback or the item cannot log cooks (#657)", async () => {
  const { RecipeRow } = await loadRow();
  assert.equal(
    RecipeRow({ item: RECIPES[0] }).props.subtitleAction,
    undefined,
    "no callback — no control",
  );
  assert.equal(
    RecipeRow({ item: { ...RECIPES[0], canLogCook: false }, onLogCookPress: () => { /* noop */ } }).props
      .subtitleAction,
    undefined,
    "canLogCook false — no control",
  );
});

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as unknown as TestRuntime["React"];
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
    const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const pages = (await import("../../../dist/pages/eciperay/HomePage.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider,
      fixtureVoice: voiceFixtures.fixtureVoice,
      HomePage: pages.HomePage as TestComponent,
    };
  })();
  return runtimePromise;
}

async function renderHome(props: Record<string, unknown>) {
  const {
    React,
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
    HomePage,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    React.createElement(
      TamaguiProvider,
      { config },
      React.createElement(
        VoiceProvider,
        { voice: fixtureVoice },
        React.createElement(HomePage, {
          title: "Home",
          subtitle: "Welcome back",
          browseLabel: "Browse recipes",
          addLabel: "Add a recipe",
          sharedWithMeLabel: "Shared with me",
          recipesTitle: "Recently viewed",
          emptyMessage: "Nothing here yet",
          browseHref: "/recipes",
          addHref: "/recipes/new",
          sharedWithMeHref: "/shared-with-me",
          ...props,
        }),
      ),
    ),
  );
}

const RECIPES = [
  {
    id: "r1",
    href: "/recipes/r1",
    title: "Tuscan Chicken",
    subtitle: "4 servings · 45 min",
    rating: 4,
  },
  { id: "r2", href: "/recipes/r2", title: "Fudgy Brownies", subtitle: "12 servings · 35 min" },
];

void test("SSR: rows render title, subtitle and rating from the items (#657)", async () => {
  const html = await renderHome({ recipes: RECIPES, onLogCookPress: () => { /* noop */ } });
  assert.ok(html.includes("Tuscan Chicken"), "rated row title renders");
  assert.ok(html.includes("4 servings · 45 min"), "rated row subtitle renders");
  assert.ok(html.includes("Fudgy Brownies"), "unrated row title renders");
  assert.ok(
    html.includes("Log a cook of Tuscan Chicken, rated 4 out of 5 stars"),
    "the rated row's stars carry the log-cook label",
  );
  assert.ok(
    html.includes("Log a cook of Fudgy Brownies"),
    "the unrated row's icon-only star carries the log-cook label",
  );
});

void test("SSR: no Delete and no Log cook text button exists in the rows (#657)", async () => {
  const html = await renderHome({ recipes: RECIPES, onLogCookPress: () => { /* noop */ } });
  assert.doesNotMatch(html, />Delete</);
  assert.doesNotMatch(html, />Log cook</);
});

void test("SSR: omitting onLogCookPress renders no log-cook control (#657)", async () => {
  const html = await renderHome({ recipes: RECIPES });
  assert.ok(html.includes("Tuscan Chicken"), "rows still render as links");
  assert.doesNotMatch(html, /Log a cook of/);
});

void test("HomePage renders the cook-log form as the matching row's accessory from the cookLogForm data prop (#930)", async () => {
  const { HomePage, RecipeRow, RatingForm } = await loadRow();
  const onSubmit = () => { /* noop */ };
  const onSkip = () => { /* noop */ };
  const baseProps = {
    title: "Home",
    subtitle: "Welcome back",
    browseLabel: "Browse recipes",
    addLabel: "Add a recipe",
    sharedWithMeLabel: "Shared with me",
    recipesTitle: "Recently viewed",
    emptyMessage: "Nothing here yet",
    browseHref: "/recipes",
    addHref: "/recipes/new",
    sharedWithMeHref: "/shared-with-me",
    recipes: RECIPES,
    onLogCookPress,
  };
  const tree = HomePage({
    ...baseProps,
    cookLogForm: { recipeId: "r1", onSubmit, onSkip, isPending: false },
  });
  const rows = findAllByType(tree, RecipeRow);
  assert.equal(rows.length, RECIPES.length);
  const accessory = rows[0].props.accessory as TestElement;
  assert.equal(accessory.type, RatingForm, "the open row's accessory is the DS RatingForm");
  assert.equal(accessory.props.variant, "light", "the in-list form takes the light variant (#687)");
  assert.equal(accessory.props.onSubmit, onSubmit, "the host's submit handler crosses");
  assert.equal(accessory.props.onSkip, onSkip, "the host's skip handler crosses");
  assert.equal(accessory.props.isPending, false);
  assert.equal(rows[1].props.accessory, null, "rows without an open form carry no accessory");
  const closed = HomePage({ ...baseProps });
  for (const row of findAllByType(closed, RecipeRow)) {
    assert.equal(row.props.accessory, null, "no cookLogForm data — no form renders");
  }
});

void test("SSR: the cook-log form renders under the open row only (#930)", async () => {
  const html = await renderHome({
    recipes: RECIPES,
    onLogCookPress: () => { /* noop */ },
    cookLogForm: {
      recipeId: "r1",
      onSubmit: () => { /* noop */ },
      onSkip: () => { /* noop */ },
      isPending: false,
    },
  });
  assert.match(html, /How did it go\?/, "the rating form's title renders for the open row");
});
