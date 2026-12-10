---
"@spudly/ui": major
---

Remove `MemorizeReviewPage` (and its `MemorizeReviewPageProps` / `MemorizeReviewPageVerse` types) from `@spudly/ui` (#1169): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #191) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
