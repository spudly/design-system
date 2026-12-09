---
component: RecipesPage
run_when:
  - "a catalog page's loading or error state (Discover, Home, MealsHub, Recipes, ShoppingList, Tags), or a changeset naming the list loading or error states."
  - "src/pages/eciperay/RecipesPage.tsx (including its page-local row and log-cook control compositions), its stories, or a changeset naming RecipesPage or the Shared-with-me screen."
---

# RecipesPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/RecipesPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## List states

Open in `Pages/Eciperay/RecipesPage`: Loading,
LoadingMore.

1. The loading state is a centered Spinner (Center +
   Spinner) composed by the page: the spinner renders
   centered in its parent with its label as its accessible name (verify the rendered element's `aria-label` or the accessibility tree — the label is not displayed as visible text); the state carries
   no padding or margin of its own — spacing around it is
   the parent's. The same composition renders directly at
   the foot of a list for the loading-more slot — check
   that rendering in `Pages/Eciperay/RecipesPage`:
   LoadingMore, where the spinner follows the last card
   directly — the list's separator renders only between
   cards, so no gap follows the last card.
2. A list's error state has no wrapper component: the page
   renders the Alert component directly — check in
   `Pages/Eciperay/RecipesPage`: DiscoveryError, where the alert
   sits under its section heading, flush to the parent's inset.

**Run when:** a catalog page's loading or error state
(Discover, Home, MealsHub, Recipes, ShoppingList, Tags), or
a changeset naming the list loading or error states.

## RecipesPage

Open in `Pages/Eciperay/RecipesPage`: Default, Filtered, Empty,
Loading, LoadingMore, ExpandedAccessory, OwnOnly,
DiscoveryOnly, DiscoveryError, WithPageTitle,
GroupedOwnSections, BrowseModes, IngredientMode.

Since #415 this is the unified "Recipes" browse: the user's own
material (created + shared-with-me) first under its heading,
then public discovery content under its heading, on one scroll
surface. Since the #973 rework the page renders NO search field
and NO filter bar: search lives in the header only, and
filtering is expressed through the search query's syntax
qualifiers.

1. There is **no** search field, Filters button, or filter
   chooser anywhere on the page, in either variant — the first
   thing under the (optional) lead image is the own section's
   heading. WithPageTitle (#984): when the host supplies the
   `title` prop, that copy renders above the own section as
   the DS page heading (the same CatalogHeader heading the
   public variant renders, a level-1 heading); stories
   without a title render no page heading.
1b. Browse modes (#1140): GroupedOwnSections renders the
   host's groups under their own headings (Mains / Desserts /
   Slow cooker) instead of the flat list. BrowseModes renders
   the DS switcher above the own section with the four mode
   labels; switching regroups the own area. IngredientMode
   renders the ingredient picker under the switcher — its
   options for the current search text, the selected
   ingredient as a removable chip.
2. Filtered ("chicken") narrows BOTH sections with the one
   search state the header drives: the own section lists its
   matching rows and the discovery section lists its matching
   card.
3. Default: own rows render first under "Your recipes", then
   discovery cards under "Discover" (preferred placement). The
   shared-with-me rows (Arroz con Pollo, Fudgy Brownies) carry
   the caller-supplied **"Shared with you" badge** under their
   subtitle; created rows carry no badge.
4. Section independence: DiscoveryOnly shows the own section
   collapsed to its empty state ("No recipes found.") under its
   heading — the section does **not** disappear — with the
   discovery cards below it; OwnOnly shows the own rows
   alone — the host omits the discovery props entirely, so
   no discovery heading or empty state renders at all;
   DiscoveryError shows the discovery error alert while the own
   rows above it render untouched.
5. Empty shows both sections' empty states under their
   headings; Loading shows a spinner row under each heading
   with no recipe rows in either section.
6. LoadingMore keeps the recipe rows rendered with the footer
   spinner below them (the next-page-in-flight state,
   `isFetchingNextPage`), like RecipesPage's LoadingMore story.
7. Rows: each own row is an elevated card with a 64px cover-cropped
   thumbnail (or the gray placeholder well when the recipe has
   no image), a semibold title, and a hint subtitle. Both the
   thumbnail and the text are links to the recipe — the card
   itself is not pressable. Discovery rows are DiscoveryCards,
   each a real link to the recipe's permalink. At a narrow
   width the text block wraps under the thumbnail rather than
   collapsing beside it (the 60dp basis). ExpandedAccessory
   shows the accessory content under the card inside the same
   list item, 12px below it.
8. Log-cook control (own rows that allow cook logging only;
   discovery cards have none): a rated row's stars are one
   button with a 44dp target,
   filled by rounding (a 4.5 rating shows five amber stars),
   named "Log a cook of <title>, rated <N> out of 5 stars"; an
   unrated row shows a single gray star as the button, named
   "Log a cook of <title>". The control flows inline after the
   subtitle text, never as a trailing row item, and it hides
   on the row whose accessory is open. Rows whose data forbids
   cook logging render no control at all: in Default those are
   the shared rows — Fudgy Brownies (rated) and Arroz con Pollo
   (unrated), both badged "Shared with you" — which stay
   link-only, with no star button to check.

9. Web discovery masonry (#1148): on web, Default /
   DiscoveryMasonry shows the discovery section as a
   MasonryGrid of DiscoveryCards (ranked order across each
   row, cards are real anchors, per-card action menus on
   DiscoveryWithActions still open), and PublicCatalog shows
   the same masonry for the guest catalog. Loading /
   PublicCatalogLoading show the grid's varied-height
   skeleton, not list-shaped cards. DiscoveryLoadMoreError
   keeps its error row + retry below the masonry, and
   scrolling to the bottom still loads more (the scroll
   sentinel fires with masonry content). On native, both
   variants keep the list rendering exactly.

**Run when:** `src/pages/eciperay/RecipesPage.tsx` (including its
page-local row and log-cook control compositions), its
stories, or a changeset naming RecipesPage or the
Shared-with-me screen.
