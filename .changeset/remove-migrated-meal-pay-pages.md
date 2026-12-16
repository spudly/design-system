---
"@spudly/ui": major
---

Remove `MealFormPage`, `MealPlanDetailPage`, `MealPlanFormPage`, `MealsHubPage`, and `PayPage` (and their props/types, including `MealPlansPageItem`) from `@spudly/ui` (#1226, #1227, #1228, #1229, #1230): the pages have migrated to their host — the single live copies are in `@eciperay/client` — so hosts must import them from there instead. Breaking removal; no other page or component changes.
