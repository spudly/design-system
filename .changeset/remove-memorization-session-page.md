---
"@spudly/ui": major
---

Remove `MemorizationSessionPage` (and its `MemorizationSessionPageProps` / `MemorizationSessionPageReadyProps` / `MemorizationSessionPageWord` types) from `@spudly/ui` (#1165): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #189) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
