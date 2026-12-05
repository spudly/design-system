---
"@spudly/ui": minor
---

RecipeDetailPage: ratings now render as bare star rows overlaid on the hero image (small community row over a large personal row; the personal row collapses to a single gray star when unrated) with host press callbacks instead of the full-width ratings card; servings and scale move behind a "N servings" pill at the Ingredients heading that opens a bottom sheet with the stacked servings stepper (circled outline −/+ around an editable input) and scale presets; the comments section renders only when the recipe already has comments and no longer carries a composer. RatingStars gains a `size` step (sm/md/lg) and a `collapseWhenUnrated` display option, NumberStepper gains circled-outline stepper buttons for the sheet treatment, and two overlay widgets land: BottomSheet (the servings sheet's panel) and PositionedOverlay (the hero's top-right anchor).
