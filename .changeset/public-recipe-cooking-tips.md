---
"@spudly/ui": minor
---

RecipeDetailPage's guest form gains cooking tips (#939): the guest overview (`RecipeDetailPageGuestOverviewProps`) accepts `cookingTipLabels?: string[]`, mirroring the owner overview's plural prop (#918). Each entry renders as its own centered italic accent line under the overview, stacked in array order; omitting the prop or passing an empty list renders no lines. Hosts pass the recipe's tips (each already carrying its "Tip: " prefix, as on the owner form) to show them to guest viewers on the public recipe detail. Verify after adopting: a guest viewing a recipe with tips sees one italic tip line per entry in order under the overview, and a recipe with no tips shows no tip lines.
