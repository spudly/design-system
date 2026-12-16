---
component: AutocompletePicker
run_when:
  - "src/pages/eciperay/RecipeFormPage.tsx, src/widgets/form/AutocompletePicker.tsx, their stories, or a changeset naming the page or AutocompletePicker. Run only the numbered cases for the page that changed."
  - "src/widgets/form/AutocompletePicker.tsx, its stories, or a changeset naming AutocompletePicker."
---

# AutocompletePicker — manual test steps

Colocated manual test steps for `src/widgets/form/AutocompletePicker.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeFormPage

Open in `Pages/Eciperay/RecipeFormPage`: Default, Empty,
ContentLocked, VersionDiff.

1. RecipeFormPage Default: Title, the Status toggle buttons,
   Description with its "Generate" action, the Servings
   / Prep / Cook fields in one equal-width EqualColumns row,
   image, Source URL, the selectable Tag badges, the
   Ingredients and Instructions slots, and the
   full-width Create Recipe button, evenly spaced in one
   scrolling form. On web, clicking a field label (Title,
   Description, Servings, Prep, Cook, Source URL) focuses its
   input.
2. ContentLocked: the lock notice renders in place of the
   Ingredients and Instructions slots — the slots disappear —
   while the scalar fields and tags remain editable.
3. VersionDiff: the ingredients and instructions changed-list
   banners render above their slots with Revert actions, and
   changed fields carry their revert actions beside the labels.

**Run when:** `src/pages/eciperay/RecipeFormPage.tsx`,
`src/widgets/form/AutocompletePicker.tsx`, their stories, or a
changeset naming the page or
AutocompletePicker. Run only the numbered cases for the
page that changed.

## AutocompletePicker

Open in `Widgets/Form/AutocompletePicker`: WithResults,
WithSelection, NoSelection, Searching, NoResults.

1. WithResults: the search field (opened mid-search,
   "peppers") sits over the matching result row with its
   "6 servings" detail, and the already-selected recipe
   renders as a removable Badge chip INSIDE the field frame,
   sharing it with the search input — no selected-items list
   renders below the field. Pressing the result adds it as
   another in-field chip and the picker stays available to
   add more, an already-selected result is not offered
   again, and a chip's × removes that item and returns focus
   to the search input.
2. Searching: a spinner replaces the results while the
   search is in flight — no stale result is selectable. Do
   not judge this by the chicken result: the story starts
   with the only chicken result already selected, and the
   picker filters selected results out even when it is not
   searching. While the spinner is visible, enter `peppers`
   instead and confirm its unselected result (Classic
   Stuffed Peppers) is not offered while searching.
3. NoResults: a fruitless search shows "No results found."
   NoSelection: no chips render in the field, and the empty
   search field shows no result area at all. WithSelection:
   three chips wrap inside the field frame beside the search
   input, each with its own × remove control.

**Run when:** `src/widgets/form/AutocompletePicker.tsx`, its
stories, or a changeset naming AutocompletePicker.
