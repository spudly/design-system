---
"@spudly/ui": patch
---

Remove the unused MealPlansPage page (#1145): no host imports the component, so its component, stories, contract test, and manual test steps are deleted and its barrel export is gone. MealsHubPage — the only in-package consumer — now renders the plans list itself, unchanged, and the MealPlansPageItem view-model type survives there (still exported from the package root) for hosts composing the hub.
