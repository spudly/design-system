---
"@spudly/ui": patch
---

Document the remaining pages component props with TSDoc (#1037, pages tranche): 100 previously undocumented props across 12 files under src/pages (eciperay and memorize) — including the AdminUsersList and AdminUsersRow props, the MealCookingModePage ready/error props, the RecipeDetailPage overview/ingredients/history/owner-ready/guest section props and its state-union discriminators, the RecipesPage search pair, the UnifiedLandingPage showcase/carousel props and the UnifiedLandingPageProps lead/rail/features props, and the MemorizationSessionPage and TabbedShellPage union props — now explain what each prop does and how a consumer uses it. The only pages props left without per-prop TSDoc are the `state` / `footer` pair in MealPlanDetailPage's single-line loading variant, whose exact source shape is pinned verbatim by an existing test. Comment-only change; no behavior or visual change.
