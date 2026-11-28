---
"@spudly/ui": minor
---

CookingModePage steps can now carry their own scaled-ingredients panel: a step's optional `ingredients` panel wins over the page-level panel for that step, an explicit `null` hides the panel for that step, and steps without the field fall back to the page-level panel — so hosts can show only the ingredients the current step uses while unlinked recipes keep the full-list panel on every step. MealCookingModePage steps gain the same opt-in panel, rendered only when supplied.
