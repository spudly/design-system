---
"@spudly/ui": major
---

Remove `VerseSearchPage` (and its `VerseSearchPageItem` and `VerseSearchPageProps` types) from `@spudly/ui` (#1194): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #195) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
