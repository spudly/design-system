---
"@spudly/ui": patch
---

Burn down the test-colocation/exact-base-name ESLint warnings (#1041, tranche 2): single-subject tests moved beside their subjects under exact base names, and the deliberate multi-module aggregate tests stay colocated with their primary subject area (voice tests beside the views/pages/widgets they cover, theme tests in src/themes, the icon-set test in src/icons, the copy guardrail and its baseline in src/voice) carrying reasoned per-file disables — per Stephen's 2026-12-05 ruling, aggregate tests are never exiled to a shared test/ bucket. No behavior or visual change.
