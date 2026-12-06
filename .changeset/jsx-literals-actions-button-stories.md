---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in the src/widgets/actions button-family stories (#1041): story copy in Button, ButtonRow, StackedButtonRow, and TrailingActionsRow stories is hoisted into module-level constants and referenced from JSX, following the established story pattern, instead of appearing as JSX text literals. No component, behavior, or rendered-copy change.
