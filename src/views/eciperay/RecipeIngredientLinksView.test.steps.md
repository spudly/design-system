---
component: RecipeIngredientLinksView
run_when:
  - "src/views/eciperay/RecipeIngredientLinksView.tsx or its stories."
---

# RecipeIngredientLinksView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeIngredientLinksView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

Automated: `RecipeIngredientLinksView.test.ts` (contract).

## Steps

1. Open in `Views/Eciperay/RecipeIngredientLinksView`:
   Default, Unreferenced, SuggestFailed, NotLinkable.
2. Default: the "Ingredient links" heading and intro render,
   one summary line per step ("Step 1: Chicken thighs, Olive
   oil", "Step 2: no ingredients linked", "Step 3: Smoked
   paprika"), and the Link ingredients (primary) and Suggest
   links (secondary) actions render.
3. Unreferenced: the red warning reads "Not linked to any
   step: Tomato sauce. Link them so cook mode does not miss
   them."
4. SuggestFailed: the error alert renders above the actions
   and the suggest action reads "Suggesting links…" and is
   disabled.
5. NotLinkable: the Link ingredients action is disabled and
   no suggest action renders.
