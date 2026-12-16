---
"@spudly/ui": major
---

Remove `MealDetailPage` (and its `MealDetailPageProps` and `MealDetailPageMember` types) from `@spudly/ui` (#1225): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
