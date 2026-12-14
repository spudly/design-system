---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 13 of the coverage-ratchet backfill (#1032) — 23 page, view, shared-scaffolding, and voice modules (the AdminUsersPage split modules, the UnifiedLandingPage lead/section/showcase modules, MealsHubPlansSection, AdminSectionNav, BoundedList, StepNavControls, RecipeRow, AuthFormSubmit, LabeledListSection, SectionMutedText, the authFormStory and storyFrame story scaffolding, and VoiceProvider) now each have a colocated per-component Storybook story (23 new story files). Their entries are removed from missingStory in test/coverageAllowlist.json, which drops from 26 to 3 entries. The three remaining entries are story-builder/props factories with no renderable component of their own (mealFormStory, recipeListStory, recipeFormStoryHosts) — see the PR description.
