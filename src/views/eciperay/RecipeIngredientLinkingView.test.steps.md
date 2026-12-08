---
component: RecipeIngredientLinkingView
run_when:
  - "src/views/eciperay/RecipeIngredientLinkingView.tsx or its stories."
---

# RecipeIngredientLinkingView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeIngredientLinkingView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

Automated: `RecipeIngredientLinkingView.test.ts` (contract).

## Steps

1. Open in `Views/Eciperay/RecipeIngredientLinkingView`:
   Default, LastStep, EmptyStep.
2. Default: the dialog heading reads "Step 1 of 3"; the step
   text renders; under "Check the ingredients this step
   uses:" the four ingredients render as check rows with
   Chicken thighs and Smoked paprika checked; Previous step
   is disabled, Next step is primary, Done is secondary.
3. Toggle a check row: it flips immediately. Next step
   advances the heading to "Step 2 of 3" and the checks
   change to that step's set.
4. LastStep: the heading reads "Step 3 of 3", no Next step
   action renders, and Done is primary.
5. EmptyStep: the body reads "(This step has no text yet)".
