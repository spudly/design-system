---
component: RecipeReferencePickerView
run_when:
  - "src/views/eciperay/RecipeReferencePickerView.tsx, its stories, RecipeIngredientListView, or a changeset naming the view."
---

# RecipeReferencePickerView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeReferencePickerView.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeReferencePickerView

Open in `Views/Eciperay/RecipeReferencePickerView`: Default, Empty;
and in `Views/Eciperay/RecipeIngredientListView`: WithReferencePicker.

1. Default: the search field renders first, then the candidate
   recipes in order with their detail lines; typing narrows the
   candidates (the story harness filters, as a host would).
2. Pressing a candidate reports its id to the host (in the form,
   the host appends its reference row and closes the picker).
3. Empty: the empty message renders in place of options; the
   search field stays.
4. Keyboard: focus lands on the search field first, then each
   option in display order; Enter activates the focused option.

**Run when:** `src/views/eciperay/RecipeReferencePickerView.tsx`, its stories,
RecipeIngredientListView, or a changeset naming the view.
