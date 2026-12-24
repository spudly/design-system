---
"@spudly/ui": major
---

Remove the `@spudly/ui/views` layer subpath (breaking change, #1270 tranche 2 of the layer-barrel removal). Every view module the views barrel carried now ships as its own per-component subpath mirroring the on-disk `src/views` layout — for example `import { SignInForm } from "@spudly/ui/views/eciperay/SignInForm"`, `import { RecipePreviewView } from "@spudly/ui/views/eciperay/RecipePreviewView"`, and `import { TabBarView } from "@spudly/ui/views/shared/TabBarView"` — and `src/views/index.ts` is deleted, so importing `@spudly/ui/views` no longer resolves. Hosts must change each views import to the per-component subpath for the module that defines the name they use; the exported names, props, and rendering of every view are unchanged. The other layer subpaths (pages, icons, contexts, themes, tokens, voice) are unchanged in this tranche; widgets were removed in tranche 1.
