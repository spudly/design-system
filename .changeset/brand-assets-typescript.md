---
"@spudly/ui": patch
---

Brand-asset generators are now TypeScript run with tsx (#1033): `tools/brand-assets/generate-eciperay-assets.ts` and `generate-memorize-assets.ts` (with a shared helper) replace the Python scripts, rasterizing via sharp (devDependency only) instead of cairosvg + Pillow, with a hand-rolled PNG-compressed ICO writer. Same inputs (the BrandMark.tsx constants) and the same output set under `assets/brand/`; the regenerated assets differ from the previous set only in rasterizer antialiasing.
