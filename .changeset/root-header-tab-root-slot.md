---
"@spudly/ui": minor
---

Add the native root-surface header slot for tab roots (#1311): `RootHeaderBar` and the `AppTopBarRootHeader` / `AppTopBarRootHeaderToggle` types, from `src/widgets/layout/AppTopBar.tsx` (the existing `./widgets/layout/AppTopBar` subpath — no new exports). A host's `AppShellPage` renders it on a tab root from data — the root's title, its header toggles (callbacks with an optional DS icon and the host's `selected` state), and the standard header-search contract (`AppTopBarSearch`) rendered as an expanding search (search-icon trigger; the focused field replaces the bar's row and collapses back on blur) — so hosts can retire the react-navigation library header on tab roots (Eciperay's RecipesList header, whose expanding search and discovery-deck toggle had no native shell slot).
