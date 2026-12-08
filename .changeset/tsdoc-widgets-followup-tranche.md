---
"@spudly/ui": patch
---

Document the remaining widgets component props with TSDoc (#1037, widgets follow-up tranche): the `CircledStepButton` props in NumberStepper, the `standard` prop of `ContextualTopBar` in AppTopBar, and the `open` / `onOpenChange` / `children` props of BottomSheet now explain what each prop does and how a consumer uses it, so the `component-props-tsdoc` rule reports no missing descriptions anywhere in src/widgets or src/icons. Comment-only change; no behavior or visual change.
