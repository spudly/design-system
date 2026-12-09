---
"@spudly/ui": patch
---

Meal plan calendar day cells now have borders (#1119): every day column in the week and month grids renders with a solid 1px border in the border token, so the month view reads as a calendar instead of loose columns of text. The week/month rows now lay out as a CSS grid with equal `minmax(0, 1fr)` tracks on web, so a day with very long entry titles or many entries renders at exactly the same width as an empty day and all week rows stay aligned; entry titles in month cells truncate to a single line with an ellipsis inside their cell (the "+N more" count is unchanged). Drop-target columns still show a dashed border and the active drop target still highlights, both distinct from the resting border.
