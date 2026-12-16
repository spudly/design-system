---
"@spudly/ui": major
---

Remove `TagsPage` (and its `TagsPageProps`, `TagsPageTag`, and `TagsPageOperationResult` types) from `@spudly/ui` (#1164): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
