---
"@spudly/ui": major
---

Remove `MyVersesPage` (and its `MyVersesPageItem`, `MyVersesPageProps`, and `MyVersesPageStatus` types) from `@spudly/ui` (#1192): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #193) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
