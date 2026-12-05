---
"@spudly/ui": patch
---

Add `RecipeTipsEditorView`, a root-exported tips-editor surface for the recipe form (#1056). Hosts compose it for the repeatable tips section — keyed tip rows with one input per tip, move up / down and remove actions per row (the boundary rows' impossible moves disabled), and the add action in the section's label row — with section label, empty message, and add label overridable and defaulting from the voice object, replacing the host-side Tamagui tips section in eciperay's RecipeForm.
