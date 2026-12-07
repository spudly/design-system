---
"@spudly/ui": patch
---

Fix: AppTopBar's nav-item icon prop type compiles again — the IconName type import dropped during the TSDoc tranche merge is restored, un-breaking typecheck on main and on every PR built on it.
