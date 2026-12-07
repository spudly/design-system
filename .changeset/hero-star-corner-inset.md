---
"@spudly/ui": patch
---

PositionedOverlay: the overlay anchor's inset shrinks from spacing step 3 (12px) to step 1 (4px) on the right edge, and the top anchor is offset above the surface so the star glyphs' visible distance to the top edge equals their visible distance to the right edge, so the RecipeDetailPage hero star overlay sits tight to the hero image's top-right corner — equally inset from both edges — on mobile and desktop instead of floating in from the edges (#1086).
