---
"@spudly/ui": minor
---

Add a `MealPlanPickerPanel` component (#986): the bottom-anchored, purely presentational picker panel the meal-plan entry and move pickers compose (eciperay #811), so the app and web hosts no longer build those panels from raw Tamagui primitives. Semantic props only — title, options, selected value, search text + `onSearchChange`, `onSelect`, `onClose`, and host-supplied copy for the search field, the empty / searching states, and the close control; the DS owns all styling, and every state (the search, the move picker's two steps, visibility) stays host-owned. The search field (the DS `SearchField`) renders only when the host passes the search props, as the entry picker does; the move picker omits them. Also adds `MealPlanMoveTrigger`, which renders the meal-plan detail screen's "Move to day…" trigger label as a DS button with the screen's existing accessible name ("Move an entry to another day").
