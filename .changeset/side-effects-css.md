---
"@spudly/ui": patch
---

Fix `sideEffects` so production bundlers keep the per-brand stylesheet imports: the package now declares `sideEffects: ["**/*.css"]` instead of `false`. No JS module performs work on import, so JS tree-shaking is unchanged, but a bare import of `@spudly/ui/styles/eciperay.css` or `@spudly/ui/styles/emindray.css` is no longer discarded as side-effect-free.
