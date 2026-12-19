---
"@spudly/ui": minor
---

Ship per-brand Tamagui configuration CSS as `@spudly/ui/styles/eciperay.css` and `@spudly/ui/styles/emindray.css` (#1260): the build now generates a stylesheet per brand theme — `dist/styles/eciperay.css` from the Eciperay (Warm Harvest) theme and `dist/styles/emindray.css` from `memorizeTheme` (the Emindray / Quiet Dawn brand theme) — and exposes each through its own package exports subpath, so each brand's apps can link or import their brand's configuration CSS in place of their inline configuration CSS. No generic `@spudly/ui/styles.css` export ships. The package's JavaScript output is unchanged.
