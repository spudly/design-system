---
"@spudly/ui": patch
---

Document the widgets component props with TSDoc (#1037, tranche 2 — the widgets category): 124 previously undocumented props across 49 files under src/widgets (actions, content, data, feedback, form, layout, and overlays) now explain what each prop does and how a consumer uses it, so the `component-props-tsdoc` rule reports no missing descriptions anywhere in src/widgets. Comment-only change; no behavior or visual change.
