---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in the src/widgets/data stories (#1041): the original JSX literals are restored and the rule is disabled per story file, because story demo copy is not shipped UI and does not flow through the i18n voice system. No component, behavior, or rendered-copy change.
