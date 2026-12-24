---
"@spudly/ui": major
---

Remove the `@spudly/ui/widgets` layer subpath (breaking change, #1270 tranche 1 of the layer-barrel removal). Every widget module the widgets barrel carried now ships as its own per-component subpath mirroring the on-disk `src/widgets` layout — for example `import { Button } from "@spudly/ui/widgets/actions/Button"`, `import { Card } from "@spudly/ui/widgets/layout/Card"`, and `import { Dialog } from "@spudly/ui/widgets/overlays/Dialog"` — and `src/widgets/index.ts` is deleted, so importing `@spudly/ui/widgets` no longer resolves. Hosts must change each widgets import to the per-component subpath for the module that defines the name they use; the exported names, props, and rendering of every widget are unchanged. The other layer subpaths (pages, views, icons, contexts, themes, tokens, voice) are unchanged in this tranche.
