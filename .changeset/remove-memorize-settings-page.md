---
"@spudly/ui": major
---

Remove `MemorizeSettingsPage` (and its `MemorizeSettingsPageProps` type) from `@spudly/ui` (#1191): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #192) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
