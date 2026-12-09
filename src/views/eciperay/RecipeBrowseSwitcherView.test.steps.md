---
component: RecipeBrowseSwitcherView
run_when:
  - "src/views/eciperay/RecipeBrowseSwitcherView.tsx, its stories, RecipesPage's browse-mode props, or a changeset naming the browse-mode switcher."
---

# RecipeBrowseSwitcherView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeBrowseSwitcherView.tsx` (design-system #1140).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeBrowseSwitcherView

Open in `Views/Eciperay/RecipeBrowseSwitcherView`: Default,
IngredientMode; and in `Pages/Eciperay/RecipesPage`:
GroupedOwnSections, BrowseModes, IngredientMode.

1. Default: the switcher renders All / Categories / A–Z /
   By ingredient in that order; All carries the active ink
   and selected state, the rest the muted ink.
2. Pressing each tab selects it — the active treatment moves
   to the pressed tab and no other tab stays selected.
3. IngredientMode: By ingredient carries the active
   treatment on open.
4. BrowseModes (RecipesPage): switching modes regroups the
   own section under the switcher — Categories shows the
   category headings, A–Z the letter headings, By ingredient
   shows the ingredient picker under the switcher.
