---
"@spudly/ui": major
---

Remove the `@spudly/ui/contexts` layer subpath (breaking change, #1270 tranche 5 of the layer-barrel removal). Every module the contexts barrel carried now ships as its own per-context subpath mirroring the on-disk `src/contexts` layout — for example `import { LoadingScope, useLoadingScope } from "@spudly/ui/contexts/LoadingScope"` — and `src/contexts/index.ts` is deleted, so importing `@spudly/ui/contexts` no longer resolves. Hosts must change each contexts import to the per-context subpath for the module that defines the name they use; the exported names, props, and rendering of every context are unchanged. The other layer subpaths (themes, tokens, voice) are unchanged in this tranche; widgets were removed in tranche 1, views in tranche 2, pages in tranche 3, and icons in tranche 4.
