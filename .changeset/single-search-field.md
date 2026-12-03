---
"@spudly/ui": minor
---

One search field for recipes: `RecipesPage` no longer renders its own search field — `CatalogFiltersBar` is filters-only (its search, search-help, and search-hint props are removed, as is the page's public `searchPlaceholder` prop) and the page's `search`/`onSearchChange` state is driven solely by the header search. The header search gains the syntax-help trigger: `SearchField` accepts a `searchHelp` content prop and renders an in-field help icon button on its right side (beside the clear control) opening `SearchHelpPopover`, which gains an icon trigger form; `AppTopBarSearch` (and therefore `AppShellPageSearch`) carries the same `searchHelp` data through. A recipes page now shows exactly one search field — the header's, with its placeholder and a working help trigger — and its Filters button and chooser work exactly as before.
