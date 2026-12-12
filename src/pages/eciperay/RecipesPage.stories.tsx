/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { storyImageWide } from "../../storyFixtures.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import {
  RecipesPage,
  type RecipeBrowseModeValue,
  type RecipesPageDiscoveryItem,
  type RecipesPageItem,
  type RecipesPageOwnSection,
} from "./RecipesPage.js";

/**
 * Stories for the real unified RecipesPage component (#415) —
 * not a made-up page composition: this renders the same
 * component the Eciperay app will consume for its single
 * "Recipes" browse, driven by fixture props. The page renders
 * the user's own material (created + shared-with-me, shared
 * items carrying their caller-supplied badge) first, then
 * public discovery content. The page renders no search or
 * filter UI of its own (#973 rework): search lives in the
 * header, and filtering is expressed through the search
 * query's syntax qualifiers.
 *
 * The own-section fixtures below mirror the retired #44 browse
 * demo's data; the discovery fixtures mirror DiscoverPage's
 * stories (the app's composed "By {author} · {rating} ·
 * {satiety}" subtitle and the permalink href shape). The
 * Shared* stories of the #185 consolidation are retired with
 * that contract: shared-with-me is no longer a separate
 * configuration of this page — it is the badged items inside
 * Default's own section.
 *
 * The frame differs from the Pages PageFrame on purpose: PageFrame
 * leaves height unbounded so the story canvas owns it, but a real
 * FlatList needs a bounded viewport to virtualize against — an
 * unbounded one is also exactly the #188 failure shape. So the
 * preview frame defaults to a phone viewport (430×844) and the list bounds inside
 * it. Fixed dimensions keep Chromatic screenshots deterministic.
 * Theme pinned to Warm Harvest, Eciperay's brand, like Pages/Eciperay.
 */
const meta: Meta<typeof RecipesPage> = {
  title: "Pages/Eciperay/RecipesPage",
  component: RecipesPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipesPage>;

// Ratings ride the view model separately (`rating`), the way the
// app passes its display rating; the subtitle stays rating-free.
// The mix is deliberate: rated rows render their stars as the
// log-cook control, unrated rows (Arroz con Pollo, Beef Chili)
// render the icon-only button. Two rows (Arroz con Pollo, Fudgy
// Brownies) carry the caller-supplied shared-with-me badge —
// they are the recipes someone shared with the user; the rest
// are the user's own creations and carry no badge. The shared
// rows also set `canLogCook` to false (cook logs are owner-only),
// so they render no log-cook control — link-only rows.
const recipeItems: RecipesPageItem[] = [
  {
    id: "tuscan-chicken",
    href: "/recipes/tuscan-chicken",
    title: "Creamy Tuscan Garlic Chicken",
    subtitle: "4 servings · 30 min · Satiety 60",
    rating: 4.5,
    // #948: this row carries owner warnings — the row renders
    // the small warning indicator beside its title and folds
    // this label into its accessible name.
    warningLabel: "Has recipe warnings",
  },
  {
    id: "stuffed-peppers",
    href: "/recipes/stuffed-peppers",
    title: "Classic Stuffed Peppers",
    subtitle: "6 servings · 45 min · Satiety 72",
    rating: 5,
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
    id: "fudgy-brownies",
    href: "/recipes/fudgy-brownies",
    title: "Fudgy Brownies",
    subtitle: "12 servings · 35 min · Satiety 40",
    rating: 3,
    badgeLabel: "Shared with you",
    canLogCook: false,
  },
  {
    id: "chicken-tikka",
    href: "/recipes/chicken-tikka",
    title: "Chicken Tikka Masala",
    subtitle: "4 servings · 40 min · Satiety 64",
    rating: 4,
  },
  {
    id: "beef-chili",
    href: "/recipes/beef-chili",
    title: "Beef Chili",
    subtitle: "6 servings · 60 min · Satiety 75",
  },
  {
    id: "pollo-brasa",
    href: "/recipes/pollo-brasa",
    title: "Pollo a la Brasa",
    subtitle: "4 servings · 55 min · Satiety 70",
    rating: 4,
  },
];

// The discovery section's fixtures: DiscoverPage's story items,
// unchanged — the public catalog's composed subtitle line and
// permalink hrefs.
const discoveryItems: RecipesPageDiscoveryItem[] = [
  {
    id: "tuscan-chicken",
    title: "Creamy Tuscan Garlic Chicken",
    subtitle: "By Maria · ★ 4.5 · Satiety 60",
    href: "/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken",
  },
  {
    id: "stuffed-peppers",
    title: "Classic Stuffed Peppers",
    subtitle: "By Anonymous · ★ 5 · Satiety 72",
    href: "/recipe/stuffed-peppers/classic-stuffed-peppers",
  },
  {
    id: "arroz-con-pollo",
    title: "Arroz con Pollo",
    subtitle: "By Diego · ★ 4 · Satiety 68",
    href: "/recipe/arroz-con-pollo/arroz-con-pollo",
  },
  {
    id: "fudgy-brownies",
    title: "Fudgy Brownies",
    subtitle: "By Priya · ★ 3.5 · Satiety 40",
    href: "/recipe/fudgy-brownies/fudgy-brownies",
  },
  {
    id: "beef-chili",
    title: "Beef Chili",
    subtitle: "By Sam · ★ 4 · Satiety 75",
    href: "/recipe/beef-chili/beef-chili",
  },
];

function RecipesPageDemo({
  initialSearch = "",
  ownRecipes = recipeItems,
  discoveryRecipes = discoveryItems,
  loadingOwn = false,
  loadingDiscovery = false,
  ownErrorMessage = null,
  discoveryErrorMessage = null,
  discoveryLoadMoreErrorMessage = null,
  onDiscoveryLoadMoreRetry,
  paginateOwn = false,
  isFetchingNextPage = false,
  omitDiscovery = false,
  expandedRecipeId,
  withLeadImage = false,
  withPageTitle = false,
}: {
  initialSearch?: string;
  ownRecipes?: RecipesPageItem[];
  discoveryRecipes?: RecipesPageDiscoveryItem[];
  omitDiscovery?: boolean;
  loadingOwn?: boolean;
  loadingDiscovery?: boolean;
  ownErrorMessage?: string | null;
  discoveryErrorMessage?: string | null;
  discoveryLoadMoreErrorMessage?: string | null;
  onDiscoveryLoadMoreRetry?: () => void;
  paginateOwn?: boolean;
  isFetchingNextPage?: boolean;
  expandedRecipeId?: string;
  withLeadImage?: boolean;
  withPageTitle?: boolean;
}) {
  const [search, setSearch] = useState(initialSearch);

  // The app filters server-side; the demo filters BOTH sections'
  // fixtures by the one search text so the filtered state is
  // honest about what the app would pass back for the unified
  // collection.
  const visibleOwn = ownRecipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(search.toLowerCase()),
  );
  const visibleDiscovery = discoveryRecipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(search.toLowerCase()),
  );

  // Own-section pagination stand-in (#559): when the story asks
  // for it, the demo reveals the own fixtures three at a time and
  // the page's own continuation reveals the next slice — the
  // honest stand-in for the app's own next-page fetch.
  const [ownVisibleCount, setOwnVisibleCount] = useState(3);
  const pagedOwn = paginateOwn ? visibleOwn.slice(0, ownVisibleCount) : visibleOwn;
  const handleOwnLoadMore = () => {
    setOwnVisibleCount((count) => Math.min(count + 3, visibleOwn.length));
  };

  return (
    <>
      <RecipesPage
        footer={eciperayFooterFixture}
        {...(withLeadImage ? { leadImageUrl: storyImageWide } : {})}
        {...(withPageTitle ? { title: "Recipes" } : {})}
        ownTitle="Your recipes"
        ownRecipes={pagedOwn}
        loadingOwn={loadingOwn}
        ownErrorMessage={ownErrorMessage}
        {...(paginateOwn ? { onOwnLoadMore: handleOwnLoadMore } : {})}
        {...(omitDiscovery
          ? {}
          : {
              discoveryTitle: "Discover",
              discoveryRecipes: visibleDiscovery,
              loadingDiscovery,
              discoveryErrorMessage,
              discoveryLoadMoreErrorMessage,
              ...(onDiscoveryLoadMoreRetry ? { onDiscoveryLoadMoreRetry } : {}),
            })}
        isFetchingNextPage={isFetchingNextPage}
        onLogCookPress={() => { /* noop */ }}
        {...(expandedRecipeId
          ? {
              // The expanded row's cook-log form as data (#687):
              // the page renders the DS RatingForm under that
              // row, which also hides that row's log-cook control.
              cookLogForm: {
                recipeId: expandedRecipeId,
                onSubmit: () => { /* noop */ },
                onSkip: () => { /* noop */ },
                isPending: false,
              },
            }
          : {})}
        search={search}
        onSearchChange={setSearch}
      />
    </>
  );
}

export const Default: Story = {
  // The populated unified page: own + shared (badged) recipes
  // first under "Your recipes", then public discovery content
  // under "Discover".
  render: () => <RecipesPageDemo />,
};

export const WithPageTitle: Story = {
  // Page title (#984): the signed-in host supplies its page
  // heading as the `title` prop and the page renders it as the
  // DS page heading (CatalogHeader) above the own section —
  // the host no longer styles its own <h1> from DS tokens.
  render: () => <RecipesPageDemo withPageTitle />,
};

export const WithLeadImage: Story = {
  // Photography-led lead (#852): the host-supplied lead image
  // renders as the hero above the catalog.
  render: () => <RecipesPageDemo withLeadImage />,
};

export const Filtered: Story = { render: () => <RecipesPageDemo initialSearch="chicken" /> };

export const Empty: Story = {
  // Both sections empty: each collapses to its own empty state
  // under its heading — the own section does not disappear.
  render: () => <RecipesPageDemo initialSearch="quiche" />,
};

export const Loading: Story = {
  render: () => (
    <RecipesPageDemo loadingOwn loadingDiscovery ownRecipes={[]} discoveryRecipes={[]} />
  ),
};

export const LoadingMore: Story = {
  // The pagination-in-flight state (#292): rows stay rendered and
  // the footer spinner shows below them while the discovery
  // section's next page loads — the DiscoverPage LoadingMore
  // story's counterpart.
  render: () => <RecipesPageDemo isFetchingNextPage />,
};

export const ExpandedAccessory: Story = {
  // The first recipe: three cards would push
  // a later row's accessory below the fixed viewport, and the list
  // has no scroll step in the snapshot — the expanded row must be
  // the one visible in the initial frame.
  render: () => <RecipesPageDemo expandedRecipeId="tuscan-chicken" />,
};

export const OwnOnly: Story = {
  // Own material only (#512): the host omits the discovery
  // props entirely, so no discovery heading or empty state
  // renders at all — the own rows are the whole list.
  render: () => <RecipesPageDemo omitDiscovery />,
};

export const DiscoveryOnly: Story = {
  // Discovery only (the user has no own/shared recipes yet): the
  // own section collapses to its empty state rather than
  // disappearing, and the public content renders below it.
  render: () => <RecipesPageDemo ownRecipes={[]} />,
};

export const DiscoveryWithActions: Story = {
  // Per-card actions (#791): every discovery item carries the
  // host's two generic actions, so each card renders its
  // overflow-menu button; items without actions render none.
  render: () => (
    <RecipesPageDemo
      ownRecipes={[]}
      discoveryRecipes={discoveryItems.map((item) => ({
        ...item,
        actions: [
          { id: "hide", label: "Hide this recipe", icon: "error", pressed: false, onSelect: () => { /* noop */ } },
          { id: "show-less", label: "Show less like this", icon: "list", pressed: false, onSelect: () => { /* noop */ } },
        ],
      }))}
    />
  ),
};

export const DiscoveryError: Story = {
  // Section independence: the discovery load failed, so its
  // section shows the error alert — the user's own recipes
  // above it render untouched.
  render: () => (
    <RecipesPageDemo
      discoveryRecipes={[]}
      discoveryErrorMessage="We couldn't load public recipes. Check your connection and try again."
    />
  ),
};

export const DiscoveryLoadMoreError: Story = {
  // Discovery next-page failure (#559): the discovery rows stay
  // rendered and an error row with a retry action follows them,
  // instead of pagination latching silently — the discovery
  // counterpart of the own section's load-more error row.
  render: () => (
    <RecipesPageDemo
      discoveryLoadMoreErrorMessage="We couldn't load more public recipes. Check your connection and try again."
      onDiscoveryLoadMoreRetry={() => { /* noop */ }}
    />
  ),
};

export const OwnLoadMoreWhileDiscoveryError: Story = {
  // Decoupled pagination (#559): discovery is in its first-page
  // error state, yet the own section still paginates — the demo
  // reveals its own recipes three at a time through the page's
  // own continuation, which the discovery error cannot gate.
  render: () => (
    <RecipesPageDemo
      paginateOwn
      discoveryRecipes={[]}
      discoveryErrorMessage="We couldn't load public recipes. Check your connection and try again."
    />
  ),
};

// Grouped own sections (#1140): the host groups its own
// recipes (here by course) and the page renders one heading
// per group with its rows, in the host's order, instead of
// the flat list under "Your recipes".
const itemsById = (ids: string[]): RecipesPageItem[] =>
  ids
    .map((id) => recipeItems.find((item) => item.id === id))
    .filter((item): item is RecipesPageItem => item !== undefined);

const groupedSections: RecipesPageOwnSection[] = [
  { title: "Mains", items: itemsById(["tuscan-chicken", "stuffed-peppers", "chicken-tikka"]) },
  { title: "Desserts", items: itemsById(["fudgy-brownies"]) },
  { title: "Slow cooker", items: itemsById(["beef-chili"]) },
];

const letterSections: RecipesPageOwnSection[] = [
  { title: "A", items: itemsById(["arroz-con-pollo"]) },
  { title: "B", items: itemsById(["beef-chili", "fudgy-brownies"]) },
  { title: "C", items: itemsById(["tuscan-chicken", "chicken-tikka"]) },
];

const ingredientOptions = [
  { id: "chicken", label: "Chicken" },
  { id: "garlic", label: "Garlic" },
  { id: "chocolate", label: "Chocolate" },
];

/**
 * The browse-modes demo (#1140): the demo holds the mode the
 * way the host holds it in its browse state, regroups its
 * fixtures per mode (the host's grouping computation), and
 * feeds the ingredient picker its options for the current
 * search text — the page only renders and reports.
 */
function BrowseModesDemo({ initialMode = "categories" }: { initialMode?: RecipeBrowseModeValue }) {
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<RecipeBrowseModeValue>(initialMode);
  const [ingredientSearch, setIngredientSearch] = useState("ch");
  const [selectedIngredientId, setSelectedIngredientId] = useState<string | null>("chicken");
  const selectedIngredient =
    ingredientOptions.find((option) => option.id === selectedIngredientId) ?? null;

  const ownSections =
    mode === "categories" ? groupedSections : mode === "az" ? letterSections : undefined;
  const visibleByIngredient =
    selectedIngredientId === "chicken"
      ? recipeItems.filter((item) => item.title.toLowerCase().includes("chicken"))
      : recipeItems;

  return (
    <RecipesPage
      footer={eciperayFooterFixture}
      ownTitle="Your recipes"
      {...(ownSections
        ? { ownSections }
        : { ownRecipes: mode === "ingredient" ? visibleByIngredient : recipeItems })}
      browseMode={mode}
      onBrowseModeChange={setMode}
      ingredientPicker={{
        searchText: ingredientSearch,
        onSearchTextChange: setIngredientSearch,
        options: ingredientOptions.filter((option) =>
          option.label.toLowerCase().includes(ingredientSearch.toLowerCase()),
        ),
        selectedItem: selectedIngredient,
        onSelectItem: setSelectedIngredientId,
        onRemoveSelectedItem: () => {
          setSelectedIngredientId(null);
        },
        placeholder: "Search ingredients",
        searchAccessibilityLabel: "Ingredient",
      }}
      onLogCookPress={() => { /* noop */ }}
      search={search}
      onSearchChange={setSearch}
    />
  );
}

export const GroupedOwnSections: Story = {
  // Grouped own sections (#1140): the own area renders the
  // host's groups under their own headings instead of the
  // flat list; discovery is omitted so the groups are the
  // whole page.
  render: () => (
    <RecipesPage
      footer={eciperayFooterFixture}
      ownTitle="Your recipes"
      ownSections={groupedSections}
      onLogCookPress={() => { /* noop */ }}
      search=""
      onSearchChange={() => { /* noop */ }}
    />
  ),
};

export const BrowseModes: Story = {
  // The browse-mode switcher (#1140): the DS-owned switcher
  // sits above the own section with the host's mode labels;
  // switching modes regroups the own area (Categories here
  // on open).
  render: () => <BrowseModesDemo />,
};

export const IngredientMode: Story = {
  // Ingredient mode (#1140): the picker slot renders under
  // the switcher — the host's options for the current search
  // text, with the selected ingredient applied as a chip.
  render: () => <BrowseModesDemo initialMode="ingredient" />,
};

export const DiscoveryMasonry: Story = {
  // Web discovery masonry (#1148): on web the discovery
  // section renders through MasonryGrid with DiscoveryCard
  // per item (this story, like every Storybook story, is the
  // web rendering); on native the same props keep the list
  // rendering — native parity is covered by the page tests,
  // since Storybook here is web-only.
  render: () => <RecipesPageDemo />,
};

// The public variant's catalog (#1148): the signed-out
// catalog gets the same web masonry treatment as the
// signed-in discovery section.
function PublicCatalogDemo({
  recipes = discoveryItems,
  loading = false,
  errorMessage = null,
  emptyMessage,
}: {
  recipes?: RecipesPageDiscoveryItem[];
  loading?: boolean;
  errorMessage?: string | null;
  emptyMessage?: string;
}) {
  const [search, setSearch] = useState("");
  return (
    <RecipesPage
      footer={eciperayFooterFixture}
      variant="public"
      title="Public recipes"
      recipes={recipes}
      loading={loading}
      errorMessage={errorMessage}
      {...(emptyMessage ? { emptyMessage } : {})}
      search={search}
      onSearchChange={setSearch}
    />
  );
}

export const PublicCatalog: Story = {
  // Public catalog, populated: the guest catalog renders
  // through MasonryGrid on web, cards as real anchors.
  render: () => <PublicCatalogDemo />,
};

export const PublicCatalogLoading: Story = {
  // Public catalog loading: the grid's masonry skeleton.
  render: () => <PublicCatalogDemo loading recipes={[]} />,
};

export const PublicCatalogEmpty: Story = {
  render: () => <PublicCatalogDemo recipes={[]} emptyMessage="No public recipes yet." />,
};

export const PublicCatalogError: Story = {
  render: () => (
    <PublicCatalogDemo
      recipes={[]}
      errorMessage="We couldn't load public recipes. Check your connection and try again."
    />
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      overlay={
        <RecipesPageDemo loadingOwn loadingDiscovery ownRecipes={[]} discoveryRecipes={[]} />
      }
    >
      <RecipesPageDemo />
    </SkeletonOverlayFrame>
  ),
};
