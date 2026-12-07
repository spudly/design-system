---
"@spudly/ui": patch
---

Document the pages and voice component props with TSDoc (#1037, tranche 4 — the pages and voice categories): 204 previously undocumented props across 36 files under src/pages (eciperay, memorize, and shared) and src/voice now explain what each prop does and how a consumer uses it, so the `component-props-tsdoc` rule reports no missing descriptions anywhere in src/pages or src/voice. Comment-only change; no behavior or visual change.
