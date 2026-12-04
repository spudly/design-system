---
"@spudly/ui": minor
---

`RecipesPage`'s signed-in variant now takes the same `title` prop the public variant always had (#984): when the host supplies it, the page renders that copy as the DS page heading (CatalogHeader — the public variant's heading, a level-1 heading) above the own and discovery sections, on web and native alike. A signed-in host can pass its "Recipes" heading as data and delete its host-styled `<h1>` with no change to the rendered heading. When no title is supplied, the signed-in page renders exactly as before — no page heading, the own section's heading opens the page.
