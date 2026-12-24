---
"@spudly/ui": major
---

Remove the `@spudly/ui/icons` layer subpath (breaking change, #1270 tranche 4 of the layer-barrel removal). Every module the icons barrel carried now ships as its own per-icon subpath mirroring the on-disk `src/icons` layout — for example `import { Icon } from "@spudly/ui/icons/Icon"`, `import { iconNames, iconsByName } from "@spudly/ui/icons/iconRegistry"`, and `import { BrandMark } from "@spudly/ui/icons/BrandMark"` — and `src/icons/index.ts` is deleted, so importing `@spudly/ui/icons` no longer resolves. Hosts must change each icons import to the per-icon subpath for the module that defines the name they use; the exported names, props, and rendering of every icon are unchanged. The other layer subpaths (contexts, themes, tokens, voice) are unchanged in this tranche; widgets were removed in tranche 1, views in tranche 2, and pages in tranche 3.
