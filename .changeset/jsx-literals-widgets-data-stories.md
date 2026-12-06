---
"@spudly/ui": patch
---

Burn down jsx-no-literals ESLint warnings in the src/widgets/data stories (#1041): story copy is hoisted into module-level constants and referenced from JSX, following the page-story fixture pattern, instead of appearing as JSX text or title-attribute literals. No component, behavior, or rendered-copy change.
