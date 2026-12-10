---
"@spudly/ui": major
---

Remove `AiSessionPage` (and its `AiSessionPageProps` / `AiSessionPageConfig` / `AiSessionPageMessage` / `AiSessionPageSession` types) from `@spudly/ui` (#1160): the page has migrated to its host — the single live copy is in `@eciperay/client` (spudly/eciperay PR #1034) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
