---
"@spudly/ui": minor
---

Add the own-library browse-mode contract to `RecipesPage` (#1140, for eciperay #794 tranche 3): pass `ownSections` to render the own area as grouped sections — one heading per host-computed group with its rows, in your order — instead of the flat list; pass `browseMode` + `onBrowseModeChange` + `browseModeLabels` to render the DS-owned browse-mode switcher (All / Categories / A–Z / By ingredient) above the own section; and in the ingredient mode the page renders your ingredient picker from the `ingredientPicker` slot (options in, selected value + change callbacks out, AutocompletePicker-shaped). Mode state, grouping, and filtering stay in your app — the page renders data and reports selections only.
