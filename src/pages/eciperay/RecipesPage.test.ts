/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract tests for RecipesPage: the unified own + discovery
 * browse page (#415), the cook-log form expanded under its row
 * (#687), the row's log-cook control and accessible names, the
 * per-section states and load-more error rows, and the #973
 * rework (no filter bar or search field on the page — filtering
 * lives in the search query's syntax qualifiers, #611).
 *
 * Converted from source scans to runtime checks in #981: the
 * page is SSR-rendered from the built output with fixture data
 * and the rendered HTML is asserted — section order and
 * independence, empty/error/loading states, row links and
 * accessible names, the badge and warning composition, the
 * log-cook control's suppression rules, and the expanded
 * cook-log form are all observable in the output. Deleted:
 * the BoundedList/native-list shell pins (the native list's
 * geometry is not SSR-observable — web renders whole-page
 * flow), the Storybook preview geometry pins and all story
 * source scans (story coverage is not runtime-observable),
 * the RatingStars fill-rounding and glyph pins (the widget's
 * own styling internals), the pointer-events counts (native
 * hit-testing internals), the row-key namespace pins (React
 * keys do not appear in rendered output), and the pagination
 * sentinel/hook internals (#559's per-section gate logic lives
 * inside the pagination hook and is not SSR-observable — the
 * load-more error ROWS it produces are pinned here instead).
 * The retired-page checks (SharedWithMePage, DiscoverPage)
 * convert to absence checks on the built barrel's type
 * surface. The dist `.d.ts` read below is a built-artifact
 * read, not a source read, and stays.
 *
 * Post-conversion corrections: the react-native stub
 * registration below is load-bearing — without it the built
 * page's BoundedList reaches react-native's Flow-typed entry
 * (`import typeof …`), which plain Node cannot parse
 * (SyntaxError: Unexpected token 'typeof'); the registration
 * order matches the passing BoundedList siblings
 * (MyVersesPage / VerseSearchPage). And the load-more error
 * assertions pin the SSR-escaped apostrophe form (`&#x27;`)
 * that React actually renders for "couldn't".
 */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";

// BoundedList imports react-native, whose Flow-typed source
// plain Node cannot parse; the stub registrations above
// redirect the bare specifier to an inert stub before the
// page module is imported (the SSR render below never renders
// the FlatList itself — web takes the whole-page flow).

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const page = (await import("../../../dist/pages/eciperay/RecipesPage.js")) as Record<
      string,
      unknown
    >;
    return { RecipesPage: page.RecipesPage };
  });
}

async function renderPage(props: Record<string, unknown>): Promise<string> {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  return renderToHtml(React.createElement(runtime.RecipesPage, props));
}

const ownItems = [
  {
    id: "tuscan-chicken",
    href: "/recipes/tuscan-chicken",
    title: "Creamy Tuscan Garlic Chicken",
    subtitle: "4 servings · 30 min · Satiety 60",
    rating: 4.5,
    warningLabel: "Has recipe warnings",
  },
  {
    id: "arroz-con-pollo",
    href: "/recipes/arroz-con-pollo",
    title: "Arroz con Pollo",
    subtitle: "8 servings · 50 min · Satiety 68",
    badgeLabel: "Shared with you",
    canLogCook: false,
  },
  {
    id: "beef-chili",
    href: "/recipes/beef-chili",
    title: "Beef Chili",
    subtitle: "6 servings · 60 min · Satiety 75",
  },
];

const discoveryItems = [
  {
    id: "public-quiche",
    title: "Public Quiche",
    subtitle: "By A. Cook · 4.5 · Satiety 55",
    href: "/recipe/public-quiche/quiche",
  },
];

function baseProps(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    search: "",
    onSearchChange: () => {
      /* noop */
    },
    ownTitle: "Your recipes",
    ownRecipes: ownItems,
    discoveryTitle: "Discover",
    discoveryRecipes: discoveryItems,
    onLogCookPress: () => {
      /* noop */
    },
    ...extra,
  };
}

void test("RecipesPage is the only browse page on the built barrel; the retired pages stay retired (#185, #784)", () => {
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /RecipesPage/);
  assert.match(types, /RecipesPageDiscoveryItem/);
  assert.ok(!types.includes("SharedWithMePage"), "SharedWithMePage stays retired (#185)");
  assert.ok(!types.includes("DiscoverPage"), "DiscoverPage stays retired (#784)");
});

void test("one row sequence: the own section precedes the discovery section, rows linking by href (#415, #248)", async () => {
  const html = await renderPage(baseProps());
  const sequence = ["Your recipes", "Creamy Tuscan Garlic Chicken", "Discover", "Public Quiche"];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = html.indexOf(marker);
    assert.ok(at > lastAt, `${marker} renders after the previous marker in the one list`);
    lastAt = at;
  }
  assert.ok(html.includes('href="/recipes/tuscan-chicken"'), "own rows link by their href");
  assert.ok(
    html.includes('href="/recipe/public-quiche/quiche"'),
    "discovery cards link by their permalink href",
  );
});

void test("shared items carry their caller-supplied badge, folded into the row's accessible name (#415)", async () => {
  const html = await renderPage(baseProps());
  assert.ok(
    html.includes("Shared with you"),
    "the caller-supplied badge renders on the shared row",
  );
  assert.ok(
    html.includes(
      'aria-label="Arroz con Pollo, 8 servings · 50 min · Satiety 68, Shared with you"',
    ),
    "the badge joins the row's accessible name — it is announced, not decoration",
  );
  assert.ok(
    html.includes(
      'aria-label="Creamy Tuscan Garlic Chicken, 4 servings · 30 min · Satiety 60, Has recipe warnings"',
    ),
    "a row's warning label folds into its accessible name after the subtitle (#948)",
  );
});

void test("the log-cook control names carry the rating; canLogCook false suppresses the control (#518)", async () => {
  const html = await renderPage(baseProps());
  assert.ok(
    html.includes("Log a cook of Creamy Tuscan Garlic Chicken, rated 4.5 out of 5 stars"),
    "the rated control's name carries the rating",
  );
  assert.ok(
    html.includes("Log a cook of Beef Chili"),
    "the unrated control's name is the action and the title",
  );
  assert.ok(
    !html.includes("Log a cook of Arroz con Pollo"),
    "a canLogCook:false row renders no log-cook control — suppression is a capability, not the badge",
  );
  const noCallback = await renderPage(baseProps({ onLogCookPress: undefined }));
  assert.ok(!noCallback.includes("Log a cook of"), "no control renders without the callback");
});

void test("the cook-log form renders under its row and hides that row's log-cook control (#687)", async () => {
  const html = await renderPage(
    baseProps({
      cookLogForm: {
        recipeId: "tuscan-chicken",
        title: "Log your cook",
        onSubmit: () => {
          /* noop */
        },
        onSkip: () => {
          /* noop */
        },
        isPending: false,
      },
    }),
  );
  assert.ok(html.includes("Log your cook"), "the form renders from the cookLogForm data prop");
  const formAt = html.indexOf("Log your cook");
  const rowAt = html.indexOf("Creamy Tuscan Garlic Chicken");
  assert.ok(formAt > rowAt, "the form renders under the row its recipeId names");
  assert.ok(
    !html.includes("Log a cook of Creamy Tuscan Garlic Chicken"),
    "the expanded row's log-cook control hides while its form is open",
  );
  assert.ok(html.includes("Log a cook of Beef Chili"), "other rows keep their log-cook control");
  const closed = await renderPage(baseProps({ cookLogForm: null }));
  assert.ok(!closed.includes("Log your cook"), "no form renders when cookLogForm is null");
});

void test("section states are independent: each section's state keys off its own props only", async () => {
  const ownError = await renderPage(baseProps({ ownErrorMessage: "Your recipes failed to load." }));
  assert.ok(ownError.includes("Your recipes failed to load."), "the own error renders as its row");
  assert.ok(ownError.includes("Public Quiche"), "an own failure never hides the discovery section");
  const discoveryError = await renderPage(
    baseProps({ discoveryErrorMessage: "Public recipes failed to load." }),
  );
  assert.ok(
    discoveryError.includes("Public recipes failed to load."),
    "the discovery error renders as its row",
  );
  assert.ok(
    discoveryError.includes("Creamy Tuscan Garlic Chicken"),
    "a discovery failure never hides the own section",
  );
  const ownLoading = await renderPage(baseProps({ loadingOwn: true }));
  assert.ok(
    !ownLoading.includes("Creamy Tuscan Garlic Chicken"),
    "the own section's rows swap for skeleton rows while it loads (#278)",
  );
  assert.ok(ownLoading.includes("Public Quiche"), "own loading leaves discovery rows mounted");
});

void test("the empty states carry the defaults, and per-host copy overrides them", async () => {
  const empty = await renderPage(baseProps({ ownRecipes: [], discoveryRecipes: [] }));
  assert.ok(empty.includes("No recipes found."), "the own empty title keeps the Recipes default");
  assert.ok(
    empty.includes("No public recipes match your search."),
    "the discovery empty title keeps the public catalog's default",
  );
  const custom = await renderPage(
    baseProps({
      ownRecipes: [],
      ownEmptyTitle: "Nothing shared yet.",
      discoveryRecipes: [],
      discoveryEmptyTitle: "Nothing public yet.",
    }),
  );
  assert.ok(custom.includes("Nothing shared yet."), "the own empty row carries the caller's copy");
  assert.ok(
    custom.includes("Nothing public yet."),
    "the discovery empty row carries the caller's copy",
  );
});

void test("the discovery section is host-optional: omitted props produce no discovery section (#512)", async () => {
  const html = await renderPage(
    baseProps({ discoveryTitle: undefined, discoveryRecipes: undefined }),
  );
  assert.ok(html.includes("Creamy Tuscan Garlic Chicken"), "the own section still renders");
  assert.ok(!html.includes("Discover"), "no discovery heading renders without the section");
  assert.ok(!html.includes("Public Quiche"), "no discovery rows render without the section");
});

void test("the load-more error rows render with their retry actions, per section (#559)", async () => {
  const discovery = await renderPage(
    baseProps({
      discoveryLoadMoreErrorMessage: "We couldn't load more public recipes.",
      onDiscoveryLoadMoreRetry: () => {
        /* noop */
      },
    }),
  );
  // React's SSR HTML-escapes the apostrophe in these messages
  // (`couldn't` renders as `couldn&#x27;t`); the escaped form is
  // the message text as it actually renders in the output.
  assert.ok(
    discovery.includes("We couldn&#x27;t load more public recipes."),
    "the discovery load-more error renders after the discovery rows",
  );
  assert.ok(
    discovery.includes("Try again"),
    "the discovery retry action renders with its default label",
  );
  const own = await renderPage(
    baseProps({
      ownLoadMoreErrorMessage: "We couldn't load more of your recipes.",
      onOwnLoadMoreRetry: () => {
        /* noop */
      },
    }),
  );
  assert.ok(
    own.includes("We couldn&#x27;t load more of your recipes."),
    "the own load-more error renders after the own rows",
  );
  assert.ok(own.includes("Try again"), "the own retry action renders");
});

void test("no search or filter bar renders on the page in the signed-in variant (#973 rework)", async () => {
  const html = await renderPage(baseProps());
  assert.ok(
    !html.includes("<input"),
    "the page renders no search field of its own — search lives in the header (#973)",
  );
  assert.ok(
    !html.includes("Filter"),
    "no filter bar or chooser renders — filtering lives in the search query (#611)",
  );
});

void test("public variant: the former DiscoverPage contract renders through this page (#547)", async () => {
  const pub = await renderPage({
    search: "",
    onSearchChange: () => {
      /* noop */
    },
    variant: "public",
    title: "Public recipes",
    recipes: discoveryItems,
  });
  assert.ok(pub.includes("Public Quiche"), "public mode renders its recipes as discovery cards");
  assert.ok(
    pub.includes('href="/recipe/public-quiche/quiche"'),
    "public cards carry the permalink",
  );
  const emptyPub = await renderPage({
    search: "",
    onSearchChange: () => {
      /* noop */
    },
    variant: "public",
    title: "Public recipes",
    recipes: [],
    emptyMessage: "No public recipes yet.",
  });
  assert.ok(emptyPub.includes("No public recipes yet."), "public mode renders its empty message");
  const errorPub = await renderPage({
    search: "",
    onSearchChange: () => {
      /* noop */
    },
    variant: "public",
    title: "Public recipes",
    recipes: discoveryItems,
    errorMessage: "The public catalog failed to load.",
  });
  assert.ok(
    errorPub.includes("The public catalog failed to load."),
    "public mode renders its first-load error",
  );
});

void test("signed-in variant: the caller-supplied page title renders as the page heading (#984)", async () => {
  const titled = await renderPage(baseProps({ title: "Recipe collection" }));
  assert.ok(
    titled.includes("Recipe collection"),
    "the signed-in variant renders the title prop as its page heading",
  );
  assert.ok(
    titled.indexOf("Recipe collection") < titled.indexOf("Your recipes"),
    "the page heading renders above the own section",
  );
  const untitled = await renderPage(baseProps());
  assert.ok(
    !untitled.includes("Recipe collection"),
    "no page heading renders when the caller supplies no title",
  );
});

void test("grouped own sections render one heading per group with its rows, in caller order (#1140)", async () => {
  const html = await renderPage(
    baseProps({
      ownSections: [
        { title: "Mains", items: [ownItems[0], ownItems[2]] },
        { title: "Desserts", items: [ownItems[1]] },
      ],
      discoveryTitle: undefined,
      discoveryRecipes: undefined,
    }),
  );
  const sequence = ["Your recipes", "Mains", "Creamy Tuscan Garlic Chicken", "Beef Chili", "Desserts", "Arroz con Pollo"];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = html.indexOf(marker);
    assert.ok(at > lastAt, `${marker} renders after the previous marker in the grouped own area`);
    lastAt = at;
  }
  const flat = await renderPage(baseProps());
  assert.ok(!flat.includes("Mains"), "no group headings render without ownSections");
});

void test("grouped own sections: every group empty collapses to the single own empty state (#1140)", async () => {
  const html = await renderPage(
    baseProps({
      ownSections: [
        { title: "Mains", items: [] },
        { title: "Desserts", items: [] },
      ],
    }),
  );
  assert.ok(html.includes("No recipes found."), "the own empty state renders when all groups are empty");
  assert.ok(!html.includes("Mains"), "empty groups render no headings over a lone empty state");
});

void test("the browse-mode switcher renders each host mode label above the own section (#1140)", async () => {
  const html = await renderPage(
    baseProps({
      browseMode: "categories",
      onBrowseModeChange: () => {
        /* noop */
      },
    }),
  );
  for (const label of ["All", "Categories", "A–Z", "By ingredient"]) {
    assert.ok(html.includes(label), `the switcher renders the host's "${label}" mode label`);
  }
  assert.ok(
    html.indexOf("Categories") < html.indexOf("Your recipes"),
    "the switcher renders above the own section",
  );
  const noSwitcher = await renderPage(baseProps());
  assert.ok(!noSwitcher.includes("By ingredient"), "no switcher renders without a browse mode");
  const custom = await renderPage(
    baseProps({
      browseMode: "all",
      onBrowseModeChange: () => {
        /* noop */
      },
      browseModeLabels: { all: "Everything", az: "Alphabetical" },
    }),
  );
  assert.ok(custom.includes("Everything"), "a host label overrides its mode's default");
  assert.ok(custom.includes("Alphabetical"), "a host label overrides the A–Z default");
  assert.ok(custom.includes("Categories"), "an omitted mode keeps its default label");
});

void test("the ingredient picker slot renders only in ingredient mode, from the host's contract (#1140)", async () => {
  const picker = {
    searchText: "ch",
    onSearchTextChange: () => {
      /* noop */
    },
    options: [{ id: "chicken", label: "Chicken" }],
    selectedItem: { id: "garlic", label: "Garlic" },
    onSelectItem: () => {
      /* noop */
    },
    onRemoveSelectedItem: () => {
      /* noop */
    },
    placeholder: "Search ingredients",
  };
  const html = await renderPage(baseProps({ browseMode: "ingredient", onBrowseModeChange: () => { /* noop */ }, ingredientPicker: picker }));
  assert.ok(html.includes("Search ingredients"), "the picker's search field renders with the host's placeholder");
  assert.ok(html.includes("Garlic"), "the selected ingredient renders as the picker's chip");
  assert.ok(html.includes("Chicken"), "the host's options render as picker results for the search text");
  const otherMode = await renderPage(baseProps({ browseMode: "all", onBrowseModeChange: () => { /* noop */ }, ingredientPicker: picker }));
  assert.ok(!otherMode.includes("Search ingredients"), "the picker slot does not render outside ingredient mode");
});

void test("the browse-mode types ship on the built pages barrel (#1140)", () => {
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /RecipeBrowseModeValue/);
  assert.match(types, /RecipesPageOwnSection/);
  assert.match(types, /RecipesPageIngredientPicker/);
});
