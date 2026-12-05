---
"@spudly/ui": patch
---

jscpd duplication burn-down final tranche (#979): stories/tests duplication drops from 1.94% to 0.92%, meeting the 1% source standard, and the stories-tests CLI threshold override is dropped so the `.jscpd.json` threshold governs both jscpd runs. Shared test scaffolding (type-block and parity-skip helpers, shell-tree and banner-notice assertions, extended voice runtime loaders, form props builders) and shared story fixtures/builders (auth form demo harness, search-help content, version toolbar, step dots, skeleton overlays, meal-form servings/step-navigation hooks, export-picker fixture) are extracted into test/ helpers and shared fixture modules; no component or API changes.
