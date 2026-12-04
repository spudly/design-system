---
component: UnifiedLandingPage
run_when:
  - "src/pages/eciperay/UnifiedLandingPage.tsx, its stories, DiscoveryCard, RecipeRow, or a changeset naming UnifiedLandingPage."
---

# UnifiedLandingPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/UnifiedLandingPage.tsx` (design-system #1002).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## UnifiedLandingPage

Open in `Pages/Eciperay/UnifiedLandingPage`: Guest, GuestWide,
SignedIn, SignedInWide, SignedInEmpty, Loading.

1. Guest: the hero title is the page's level-1 heading, centered,
   with the muted subtitle under it; Sign in (primary) and Sign up
   free (secondary) are real links (role link, their hrefs), never
   buttons. No meal-plan or recent-recipes section renders.
2. SignedIn: the personalized lead renders — the title as the
   level-1 heading, today's meal plan (plan title + its entries as
   link rows), and the recent recipes as shared recipe rows with
   the star log-cook control. No guest hero or sign-up CTA renders.
3. Both variants: the public recipe rail renders its cards in the
   host's order, each a real link to the recipe permalink, with
   photo, title, and the "By {author} · Rated {rating} out of 5"
   line where the data supplies author/rating.
4. Both variants: the feature showcase sections render in the
   `features` array's order — Tweak, Import, Meal planning,
   Cook mode, MCP in the story fixtures. Each is a
   photo-forward marketing section (not a button list): the
   photograph beside the copy (sides alternate down the page
   unless a feature sets its own `imageSide`), the full pitch
   (description plus the detail paragraph), a primary-button
   link entry point, and its interactive material — usage
   examples behind tabs (choosing a tab swaps the example
   prompt/result shown; the first example shows initially)
   and, on Tweak, the before/after comparison behind its
   switch (before shows until the switch is turned on, then
   the tweaked version shows).
5. SignedInEmpty: no meal-plan section, the recent empty message,
   and the rail empty message render; the features still
   render. Loading: skeleton rows appear in the recent and rail
   regions while the frame stays intact.

**Run when:** `src/pages/eciperay/UnifiedLandingPage.tsx`, its stories,
DiscoveryCard, RecipeRow, or a changeset naming UnifiedLandingPage.
