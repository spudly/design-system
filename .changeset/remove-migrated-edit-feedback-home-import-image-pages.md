---
"@spudly/ui": major
---

Remove `EditRecipePage`, `EditVersionPage`, `FeedbackPage`, `HomePage`, and `ImportImagePage` (and their props/types, including `EditVersionPageProps`, `FeedbackPageProps`, `HomePageRecipe`, `HomePageCookLogFormValues`, `HomePageCookLogForm`, `HomePageProps`, and `ImportImagePageProps`) from `@spudly/ui` (#1287, #1288, #1289, #1290, #1291): the pages have migrated to their host — the single live copies are in `@eciperay/client` — so hosts must import them from there instead. Breaking removal; no other page or component changes.
