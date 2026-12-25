---
component: RecipeOverviewPanel
run_when:
  - "src/views/eciperay/RecipeOverviewPanel.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeOverviewPanel."
---

# RecipeOverviewPanel — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeOverviewPanel.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeOverviewPanel

Open in `Widgets/RecipeOverviewPanel`: Default, Minimal.

1. Default: the hero photo first, then the stat pill (one
   quiet meta pill), the serif display title, the status pill,
   the description, and the tag pills stack — 8px below the
   title, 16px between the other blocks; the tag pills carry
   their named colors. Minimal shows the Servings stat pill
   above the title, then the title and the "Idea" pill only —
   no description, Prep/Cook stats, or tag row.

**Run when:** `src/views/eciperay/RecipeOverviewPanel.tsx`, its
stories, RecipeDetailPage, or a changeset
naming RecipeOverviewPanel.
