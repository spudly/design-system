---
"@spudly/ui": patch
---

Document the LoadingScope props with TSDoc (#1037, tranche 1 — the contexts category): the `children` prop now explains that the wrapped internal pieces pick up the loading state through useLoadingScope() instead of receiving a drilled loading flag. Comment-only change; no behavior or visual change.
