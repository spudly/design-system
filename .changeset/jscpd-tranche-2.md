---
"@spudly/ui": patch
---

Test and story infrastructure only: continue the jscpd duplication burn-down (#979, tranche 2) — extract shared story shells and fixtures for AppShellPage, ProfilePage, TagsPage, MealPlanDetailPage, RecipeDetailPage, CookingModePage, ImportReviewPage, VerseSearchPage, and WeekDayColumn stories; move the voice-test sentinel/render helpers, the dist-module fan-out loader, the voice-component runtime loader, the list-view contract-test suite pieces, and the element-tree walker into the shared `test/` helpers (`ssrRuntime`, `sourceRead`, `listViewTests`, `elementTree`); and share the recipe-form story hook via `pages/shared/recipeFormStory`. No component or API changes; every test's assertions and every story's rendered output are unchanged. Stories/tests duplication drops from 6.00% to 3.94%, and the `jscpd:stories-tests` ratchet threshold is lowered from 6.01 to 3.95.
