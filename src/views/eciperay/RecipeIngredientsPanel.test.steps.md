---
component: RecipeIngredientsPanel
run_when:
  - "src/views/eciperay/RecipeIngredientsPanel.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeIngredientsPanel."
---

# RecipeIngredientsPanel — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeIngredientsPanel.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeIngredientsPanel

Open in `Views/RecipeIngredientsPanel`: Default, Plain.

1. Default: the servings stepper and the Scale preset row
   fit the width without the Scale row wrapping; the Custom
   button turns into a number input when pressed and, once a
   value is entered and applied by pressing Enter or moving
   focus outside the selector, shows it selected (e.g.
   "4×"). The
   dimmed "heavy cream" row is marked missing and the
   Substitutions panel shows below the list; pressing the
   row clears the dim.
2. Plain: two unadorned rows with hairline separators and no
   substitutions panel.

**Run when:** `src/views/eciperay/RecipeIngredientsPanel.tsx`,
its stories, RecipeDetailPage, or a
changeset naming RecipeIngredientsPanel.
