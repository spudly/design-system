---
"@spudly/ui": minor
---

Pass the DS-rendered drag grip into the recipe list views' `renderDragHandle` callback: the callback now receives `(row, index, grip)` and wraps the supplied grip in the host's drag activator, instead of supplying its own handle visual. When the callback is omitted, each row still renders the bare DS grip.
