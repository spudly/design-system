---
component: RecipeFormPage
run_when:
  - "src/pages/RecipeFormPage.tsx, src/pages/MealFormPage.tsx, src/pages/MealPlanFormPage.tsx, src/widgets/form/AutocompletePicker.tsx, their stories, or a changeset naming any of the three pages or AutocompletePicker. Run only the numbered cases for the page(s) that changed; an AutocompletePicker-only change runs only the autocomplete portions of cases 4 and 5."
  - "src/widgets/form/EqualColumns.tsx, its stories, RecipeFormPage, or a changeset naming EqualColumns."
---

# RecipeFormPage — manual test steps

Colocated manual test steps for `src/pages/RecipeFormPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeFormPage, MealFormPage & MealPlanFormPage

Open in `Pages/Eciperay/RecipeFormPage`: Default, Empty,
ContentLocked, VersionDiff, PendingImage, ImageCrop,
IngredientLinks, IngredientLinking. Open in `Pages/Eciperay/MealFormPage`:
Default, NoSelection, SaveError. Open in
`Pages/Eciperay/MealPlanFormPage`: Default, NoSelection.

1. RecipeFormPage Default: Title, the Status toggle buttons,
   Description with its "Generate" action, the Servings
   / Prep / Cook fields in one equal-width EqualColumns row,
   image, Source URL, the selectable Tag badges, the
   Ingredients and Instructions slots, the Tips editor
   section (three tips, each with its field, drag grip, and
   Remove action — no Move up / Move down buttons — and the
   + Add action in the section's label row), and the
   full-width Create Recipe button, evenly spaced in one
   scrolling form. On web, clicking a field label (Title,
   Description, Servings, Prep, Cook, Source URL) focuses its
   input.
2. ContentLocked: the lock notice renders in place of the
   Ingredients and Instructions slots — the slots disappear —
   and the Tips editor disappears with them, while the scalar
   fields and tags remain editable. In Default, typing in a
   tip field updates only that tip, dragging a tip by its
   grip reorders it, Remove drops it, and + Add appends
   an empty tip; in Empty, the Tips section shows "No tips
   yet" with its + Add action staying.
3. VersionDiff: the ingredients and instructions changed-list
   banners render above their slots with Revert actions, and
   changed fields carry their revert actions beside the labels.
   PendingImage: the "Recipe image" dialog renders over the
   form with the picked image's preview and its Use image,
   Crop image, and Discard actions; each action reports its
   intent, and dismissing the dialog discards the selection.
   ImageCrop: the "Crop image" dialog renders over the form
   with the image in its aspect frame, the crop box over it
   with its corner handle, and the move / resize buttons;
   the buttons step the box, and Apply crop / Cancel crop
   report their intents.
   IngredientLinks: the "Ingredient links" section renders
   after the tips section with one summary line per step,
   the unreferenced-ingredient warning, and the Link
   ingredients / Suggest links actions.
   IngredientLinking: the walk-through dialog renders over
   the form — "Step 1 of 3", the step text, the ingredient
   check rows — and its checks toggle and steps advance.
4. MealFormPage Default: the meal-title heading, fields, the
   recipe search autocomplete (#383) — the search field (opened
   mid-search, "peppers") with the matching recipe as a result
   row carrying its servings, the selected recipes as a
   removable list, and a servings stepper per selected recipe;
   selecting the result adds it and the picker stays available
   to add more, Remove drops a selected recipe, and a search
   with no matches shows "No recipes found." NoSelection
   disables Save meal; SaveError shows the error line above
   the submit row.
5. MealPlanFormPage Default: the plan-title heading, the Starts
   on / Ends on fields, the entry search autocomplete with kind
   prefixes on its results and selected entries, and quantity
   (plus servings for recipes) steppers grouped per selected
   entry in their own field stacks; NoSelection disables Save
   plan.

**Run when:** `src/pages/RecipeFormPage.tsx`,
`src/pages/MealFormPage.tsx`, `src/pages/MealPlanFormPage.tsx`,
`src/widgets/form/AutocompletePicker.tsx`, their stories, or a
changeset naming any of the three pages or
AutocompletePicker. Run only the numbered cases for the
page(s) that changed; an AutocompletePicker-only change
runs only the autocomplete portions of cases 4 and 5.

## EqualColumns

Open in `Widgets/Form/EqualColumns`: Default.

1. Servings, Prep (min), and Cook (min) fields sit in three
   equal-width columns with an even gutter between them;
   each label sits over its own field.

**Run when:** `src/widgets/form/EqualColumns.tsx`, its
stories, RecipeFormPage, or a changeset naming EqualColumns.
