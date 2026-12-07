---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in story files (#1041): story files are now excluded from the jsx-no-literals rule by file pattern in eslint.config.ts (`src/**/*.stories.tsx`), because story copy is demo content rather than shipped UI that flows through the i18n voice/catalog machinery this rule guards. The original JSX literals in the Button, ButtonRow, StackedButtonRow, and TrailingActionsRow stories are restored, with no per-file eslint-disable comments and no literal hoisting. No component, behavior, or rendered-copy change.
