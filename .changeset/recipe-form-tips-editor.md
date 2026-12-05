---
"@spudly/ui": minor
---

RecipeFormPage now renders the recipe tips editor itself: a new `tips` data prop carries the keyed tip rows plus text-change, move, remove, and add intents, and the page renders the section's label, empty state, tip fields, and move/remove/add actions from it. Each tip row also renders the DS drag grip, and the host binds its drag activator through the editor's `renderDragHandle` — the ingredient/instruction pattern — so tips reorder by drag. Hosts keep only the tip data, state, and callbacks — no new package-root exports are added.
