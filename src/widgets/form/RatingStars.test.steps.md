---
component: RatingStars
run_when:
  - "src/widgets/form/RatingStars.tsx, its stories, the pages that compose RatingStars (RecipesPage and HomePage through recipeRow), or a changeset naming RatingStars."
---

# RatingStars — manual test steps

Colocated manual test steps for `src/widgets/form/RatingStars.tsx` (design-system #119).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RatingStars

Open in `Widgets/Form/RatingStars`: Rated, Unrated, Pressable.

RatingStars renders a five-star display rating: filled stars in
warning amber up to the rounded rating, gray after; an unrated
item in the pressable form renders a single gray star button.

1. Rated shows four filled stars then one gray for the 4 rating,
   and two filled then three gray for the 2.4 rating.
2. Unrated shows five gray stars in the display form.
3. Pressable is a keyboard focus stop that activates on
   Enter/Space without navigating.
4. The `size` steps render the same rows at three glyph sizes:
   `sm` and `lg` flank the default `md` reading size (the
   recipe hero's small community row over its large personal
   row, #1067); the pressable form's single unrated star takes
   the row's size too.
5. With `collapseWhenUnrated`, the display form's unrated value
   also renders the single gray star at the row's size (the
   hero's personal row); without it, step 2's five gray stars
   stand.
6. With `outlined` (the Outlined story), each star renders as a
   filled glyph with a visible dark stroke/outline and NO drop
   shadow, and the row stays legible over both the light and
   the dark background bands.

**Run when:** `src/widgets/form/RatingStars.tsx`, its stories,
the pages that compose RatingStars (RecipesPage and HomePage through recipeRow), or a
changeset naming RatingStars.
