---
"@spudly/ui": minor
---

Add an optional `trailingNote` to `RecipeDetailPageIngredient` (#1248): the host supplies muted secondary metadata for an ingredient row (e.g. per-ingredient nutrition, "120 cal · 3g net carbs") and the page forwards it to the row's `MarkableRow` `trailingNote`, which renders it in the muted text color. When the row is also optional, the note and the "optional" marker share the one trailing slot, joined ("120 cal · 3g net carbs · optional"). Rows without a note render exactly as before.
