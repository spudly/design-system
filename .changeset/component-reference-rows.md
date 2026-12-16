---
"@spudly/ui": minor
---

Component-reference rows for eciperay #1063 (#1234): RecipeDetailPage gains a `"recipe"` ingredient-row kind — the servings-anchored label renders as a link when the host supplies `componentHref` and as plain text when the component is unavailable, with an expandable preview region for the component's child ingredient lines (`componentChildren`). RecipeIngredientListView (and RecipeFormPage through it) gains an add-recipe-reference action (`onAddRecipeReference`), a `"recipe"` row kind in RecipeIngredientRowView (component title plus a reference-servings amount field), and a picker surface rendered from the new `referencePicker` data prop — the new RecipeReferencePickerView, whose search text and candidate options cross as data props and whose selection crosses out as an intent callback, so hosts keep all data and state.
