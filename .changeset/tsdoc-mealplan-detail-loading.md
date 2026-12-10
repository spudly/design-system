---
"@spudly/ui": patch
---

Document the remaining MealPlanDetailPage props with TSDoc (#1037, final burn-down tranche): the `state` discriminator and `footer` prop in `MealPlanDetailPageProps`' loading variant — previously the only pages props left without per-prop TSDoc, because their single-line source shape was pinned verbatim by a test — now explain what each prop does and how a consumer uses it. The loading variant was expanded to multi-line so each member can carry its comment, and the verbatim source pin in the page's test was updated to the new shape; same members, same types. With this tranche no `spudly/component-props-tsdoc` warnings remain repo-wide, so the rule is promoted from warn to error via a local override in `eslint.config.ts`. Comment-only change to the component; no behavior or visual change.
