---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in the src/widgets/actions button-family stories (#1041): the original JSX literals in the Button, ButtonRow, StackedButtonRow, and TrailingActionsRow stories are restored, and the jsx-no-literals rule is disabled for those story files only, because story copy is demo content rather than shipped UI that flows through the i18n voice/catalog machinery. No component, behavior, or rendered-copy change.
