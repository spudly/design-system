---
"@spudly/ui": major
---

Remove `AddRecipeMenuPage` (and its `AddRecipeMenuPageProps` / `AddRecipeMenuPageOption` types and the `addRecipeMenuPage` voice slot) from `@spudly/ui` (#1158): the page has migrated to its host — the single live copy is in `@eciperay/client` (spudly/eciperay PR #1034) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
