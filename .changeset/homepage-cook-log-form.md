---
"@spudly/ui": minor
---

HomePage gains a `cookLogForm` data prop (#930), following the #687 pattern already proven on RecipeDetailPage/RecipesPage and extended to CookingModePage by #871: while a form is open for a recently-viewed row, the page renders the DS RatingForm (light variant) as that row's accessory, replacing its star log-cook control. Hosts supply only the form's data and handlers, so eciperay's Home surfaces can retire their local cook-log forms. Verify after adopting: passing `cookLogForm` with a row's id shows the rating form under that row and no other; omitting it renders the page exactly as before.
