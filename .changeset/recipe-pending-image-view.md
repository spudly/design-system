---
"@spudly/ui": minor
---

Add `RecipePendingImageView`, a root-exported pending-image selection surface for hosts (#1056). When a host's picker flow produces a not-yet-applied photo selection, the modal shows its preview with Use photo / Crop photo / Discard photo actions — Use and Crop disabled while no selection is pending — so hosts can delete the hand-built Tamagui modal and its `recipeImagePreviewStyles` frame from eciperay's RecipeForm.
