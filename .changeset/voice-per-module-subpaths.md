---
"@spudly/ui": major
---

Remove the `@spudly/ui/voice` layer subpath (breaking change, #1270 tranche 8 — the final tranche of the layer-barrel removal). Every module the voice barrel carried now ships as its own per-module subpath mirroring the on-disk `src/voice` layout — `import { VoiceProvider, useVoice } from "@spudly/ui/voice/Voice"`. `src/voice/index.ts` is deleted, so importing `@spudly/ui/voice` no longer resolves. Hosts must change each voice import to the per-module subpath for the module that defines the name they use; the exported names, values, and rendering of the voice system are unchanged. This tranche completes the removal: widgets were removed in tranche 1, views in tranche 2, pages in tranche 3, icons in tranche 4, contexts in tranche 5, themes in tranche 6, and tokens in tranche 7 — no layer barrel remains.
