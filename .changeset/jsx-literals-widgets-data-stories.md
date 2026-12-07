---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in the src/widgets/data stories (#1041): the per-file eslint-disable comments are removed, because stories are now excluded from the rule by file pattern — the eslint.config.ts pattern block for story files (landed in #1077) together with @spudly/eslint-config 1.0.1, which this change bumps to. Story demo copy is not shipped UI and does not flow through the i18n voice system. No component, behavior, or rendered-copy change.
