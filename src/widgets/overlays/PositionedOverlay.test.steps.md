---
component: PositionedOverlay
run_when:
  - "src/widgets/overlays/PositionedOverlay.tsx, its stories, the pages that compose PositionedOverlay (RecipeDetailPage's hero ratings overlay), or a changeset naming PositionedOverlay."
---

# PositionedOverlay — manual test steps

Colocated manual test steps for `src/widgets/overlays/PositionedOverlay.tsx` (design-system #1067).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## PositionedOverlay

Open in `Widgets/Overlays & Disclosure/PositionedOverlay`: Default,
NoOverlay.

1. Default: the star row sits over the surface's top-right
   corner, tight to the corner, with the glyphs' visible
   distance to the top edge EQUAL to their visible distance
   to the right edge, fully contained inside the surface —
   and does not shift the surface's layout.
2. NoOverlay: the surface renders alone, identical geometry.

**Run when:** `src/widgets/overlays/PositionedOverlay.tsx`, its
stories, the pages that compose PositionedOverlay
(RecipeDetailPage's hero ratings overlay), or a changeset naming
PositionedOverlay.
