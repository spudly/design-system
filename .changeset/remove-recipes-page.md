---
"@spudly/ui": major
---

Remove `RecipesPage` (and its props/types, including the `RecipesPage*` types) from `@spudly/ui` (#1233): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
