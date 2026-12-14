---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 14 of the coverage-ratchet backfill (#1032) is the final tranche — the coverage allowlist is now empty and the gate is fully strict. The last three missingStory entries (mealFormStory, recipeListStory, recipeFormStoryHosts) are story-scaffolding modules: they export only hooks, seed data, and story-builder/props factories, with no renderable component of their own, and each is exercised through the stories of the pages and views that compose it. The coverage gate now records that scaffolding exemption explicitly (the same exemption storybookParity already records for them), so every other component module must land with its unit tests, stories, and native tests or CI fails.
