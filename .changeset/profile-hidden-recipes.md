---
"@spudly/ui": minor
---

Add a `hiddenRecipes` data prop to `ProfilePage` (#1108): when supplied, the page renders a "Hidden recipes" section at the before-feedback position, directly next to the "Show less like this" section. Each hidden recipe entry (recipe id and title) renders with an "Unhide" action that reports `onUnhide(recipeId)` — the reversal path for a hard hide ("Not interested"). The section supports loading, load-failed (with message), error, and per-entry pending (`unhidingId`) states, and its copy (title, description, empty message, and "Unhide" label) is overridable via props with voice defaults from a new `hiddenRecipesView` voice section.
