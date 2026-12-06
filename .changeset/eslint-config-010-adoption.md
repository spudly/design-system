---
"@spudly/ui": patch
---

Adopt @spudly/eslint-config 0.10.0 (#1035) and burn down the new gating errors it turns on: 88 max-lines-per-function violations fixed by extracting helpers and subcomponents across pages, widgets, overlays, stories, Storybook config, and the visual-regression tools, plus 7 unnecessary type assertions removed. No behavior or visual change.
