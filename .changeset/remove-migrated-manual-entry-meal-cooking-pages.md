---
"@spudly/ui": major
---

Remove `ManualEntryPage` and `MealCookingModePage` (and their props/types, including `MealCookingModePageIngredients`, `MealCookingModePageStep`, `MealCookingModePageReadyProps`, `MealCookingModePageErrorProps`, and `MealCookingModePageProps`) from `@spudly/ui` (#1297, #1298): the pages have migrated to their host — the single live copies are in `@eciperay/client` — so hosts must import them from there instead. Breaking removal; no other page or component changes.
