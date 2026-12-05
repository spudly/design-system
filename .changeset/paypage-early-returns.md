---
"@spudly/ui": patch
---

PayPage (#1042): replace the 5-deep chained ternary that selects the per-status copy with a helper using early returns, one per status. Behavior is identical for every status, including the fallback's `body: undefined`; no visual or API change.
