/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import { eciperayFooterFixture } from "../shared/fixtures.js";
import { storyImageWide } from "../../storyFixtures.js";


import {
  RecipesPage,
  type RecipesPageDiscoveryItem,
  type RecipesPageFilterId,
  type RecipesPageItem,
} from "./RecipesPage.js";

/**
 * Stories for the real unified RecipesPage component (#415) —
 * not a made-up page composition: this renders the same
 * component the Eciperay app will consume for its single
 * "Recipes" browse, driven by fixture props. The page renders
 * the user's own material (created + shared-with-me, shared
 * items carrying their caller-supplied badge) first, then
 * public discovery content, under ONE search/filter bar.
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
  initialActiveFilters,
  initialFilterChooserOpen = false,
  withLeadImage = false,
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
  initialActiveFilters?: RecipesPageFilterId[];
  initialFilterChooserOpen?: boolean;
  withLeadImage?: boolean;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [ingredient, setIngredient] = useState("");
  const [minCalories, setMinCalories] = useState("");
  const [maxCalories, setMaxCalories] = useState("");
  const [minSatiety, setMinSatiety] = useState("");
  const [maxSatiety, setMaxSatiety] = useState("");
  const [sort, setSort] = useState("newest");
  const [sortDir, setSortDir] = useState("desc");
  // The #96 collapsed-filter state, held by the demo the way the
  // app will hold it: which filters are added, and whether the
  // add-filter chooser is open.
  const [activeFilters, setActiveFilters] = useState(initialActiveFilters ?? []);
  const [filterChooserOpen, setFilterChooserOpen] = useState(initialFilterChooserOpen);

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
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        ingredient={ingredient}
        onIngredientChange={setIngredient}
        minCalories={minCalories}
        onMinCaloriesChange={setMinCalories}
        maxCalories={maxCalories}
        onMaxCaloriesChange={setMaxCalories}
        minSatiety={minSatiety}
        onMinSatietyChange={setMinSatiety}
        maxSatiety={maxSatiety}
        onMaxSatietyChange={setMaxSatiety}
        sort={sort}
        onSortChange={setSort}
        sortDir={sortDir}
        onSortDirChange={setSortDir}
        activeFilters={activeFilters}
        onActiveFiltersChange={setActiveFilters}
        filterChooserOpen={filterChooserOpen}
        onFilterChooserOpenChange={setFilterChooserOpen}
      />
    </>
  );
}

export const Default: Story = {
  // The populated unified page: own + shared (badged) recipes
  // first under "Your recipes", then public discovery content
  // under "Discover", one search/filter bar above both.
  render: () => <RecipesPageDemo />,
};

export const WithLeadImage: Story = {
  // Photography-led lead (#852): the host-supplied lead image
  // renders as the hero above the catalog.
  render: () => <RecipesPageDemo withLeadImage />,
};

export const Filtered: Story = {
  render: () => <RecipesPageDemo initialSearch="chicken" />,
};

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

export const FilterChooserOpen: Story = {
  // The #96 chooser state: search + Filters button, with the
  // add-filter options (every filter not yet added) showing.
  render: () => <RecipesPageDemo initialFilterChooserOpen />,
};

export const WithFiltersAdded: Story = {
  // The #96 added state: only the added filters' controls render
  // (here Status and Ingredient), each with its Remove control;
  // the remaining filters stay collapsed behind the button.
  render: () => <RecipesPageDemo initialActiveFilters={["status", "ingredient"]} />,
};

export const ExpandedAccessory: Story = {
  // The first recipe: the filter header plus three cards would push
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
          { id: "hide", label: "Hide this recipe", onSelect: () => { /* noop */ } },
          { id: "show-less", label: "Show less like this", onSelect: () => { /* noop */ } },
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

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <View position="relative">
      <RecipesPageDemo />
      <View
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        <RecipesPageDemo loadingOwn loadingDiscovery ownRecipes={[]} discoveryRecipes={[]} />
      </View>
    </View>
  ),
};
