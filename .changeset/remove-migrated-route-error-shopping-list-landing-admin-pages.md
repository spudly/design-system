---
"@spudly/ui": major
---

Remove `RouteErrorPage`, `ShoppingListPage`, `UnifiedLandingPage`, and `AdminPage` (and their props/types, including the `UnifiedLandingPage*` types and page-local section modules) from `@spudly/ui` (#1283, #1284, #1285, #1286): the pages have migrated to their host — the single live copies are in `@eciperay/client` — so hosts must import them from there instead. Breaking removal; no other page or component changes.
