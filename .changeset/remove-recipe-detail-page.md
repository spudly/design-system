---
"@spudly/ui": major
---

Remove `RecipeDetailPage` (and its props/types, including the `RecipeDetailPage*` types) from `@spudly/ui` (#1231): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
