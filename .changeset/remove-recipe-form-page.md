---
"@spudly/ui": major
---

Remove `RecipeFormPage` (and its props/types, including the `RecipeFormPage*` types) from `@spudly/ui` (#1232): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
