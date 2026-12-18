---
"@spudly/ui": minor
---

Ship the Tamagui configuration CSS as `@spudly/ui/styles.css` (#1254): the build now generates `dist/styles.css` from the design system's Tamagui configuration — theme variables, tokens, fonts, media queries, and the base View/Text/DOM rules — and ships it minified (~12 KB). Consuming apps can link or import this stylesheet to serve the configuration CSS as a cacheable asset instead of inlining it in every server-rendered page. The package's JavaScript output is unchanged.
