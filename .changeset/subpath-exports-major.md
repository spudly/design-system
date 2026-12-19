---
"@spudly/ui": major
---

Remove the package root entry and ship per-entry subpath exports. `@spudly/ui` itself no longer resolves — import each layer from its subpath instead: `@spudly/ui/pages`, `@spudly/ui/widgets`, `@spudly/ui/views`, `@spudly/ui/icons`, `@spudly/ui/contexts`, `@spudly/ui/themes`, `@spudly/ui/tokens`, `@spudly/ui/voice`, and `@spudly/ui/tamagui.config` (the per-brand `@spudly/ui/styles/eciperay.css` and `@spudly/ui/styles/emindray.css` entries are unchanged). Every name the root used to carry is available from the subpath that owns its layer. The package also now declares `sideEffects: false` — no JS module performs work on import (styles ship as the separate CSS entries) — so bundlers can tree-shake and code-split each entry without workarounds.
