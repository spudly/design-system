---
"@spudly/ui": minor
---

Ship the Memorize (Quiet Dawn) Tamagui configuration CSS as `@spudly/ui/styles/memorize.css` (#1260): the build now generates a stylesheet per brand theme — `dist/styles/memorize.css` from `memorizeTheme`, alongside the existing Eciperay (Warm Harvest) artifact — and exposes it through its own package exports subpath, so Memorize-brand apps can link or import their brand's configuration CSS in place of their inline configuration CSS. The existing `@spudly/ui/styles.css` entry is unchanged and still carries the Eciperay brand's stylesheet. The package's JavaScript output is unchanged.
