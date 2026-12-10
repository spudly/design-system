---
"@spudly/ui": major
---

Remove `ConsentPreferencesPage` (and its `ConsentPreferencesPageProps` / `ConsentPreferencesPageChoice` types, plus the `consentPreferencesPage` voice slot) from `@spudly/ui` (#1161): the page has migrated to its host — the single live copy is in `@eciperay/client` (spudly/eciperay PR #1034) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
