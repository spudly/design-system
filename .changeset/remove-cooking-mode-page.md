---
"@spudly/ui": major
---

Remove `CookingModePage` (and its `CookingModePageProps` / `CookingModePageStep` / `CookingModePageIngredients` / `CookingModePageCookLogForm` / `CookingModePageCookLogFormValues` types) from `@spudly/ui` (#1163): the page has migrated to its host — the single live copy is in `@eciperay/client` (spudly/eciperay PR #1036) — so hosts must import it from there instead. Breaking removal. The panel shape survives as `MealCookingModePageIngredients` on `MealCookingModePage`, its only remaining consumer; no other page or component changes.
