---
"@spudly/ui": minor
---

Add `RecipeImageCropView`, a root-exported image-crop overlay surface for hosts (#1056). When a host's picker flow opens the crop step for a selected photo, the modal shows the photo full-bleed in a frame at the image's aspect ratio with the crop box drawn at the crop rectangle's percentages, a resize handle, Move up / down / left / right and Grow crop / Shrink crop actions, any host-reported crop error as error text, and Cancel / Apply crop actions — the host supplies the crop geometry and its PanResponder handlers and folds the intents back into its crop state — so hosts can delete the hand-built Tamagui crop modal and its inline frame, crop-box, and handle styles from eciperay's RecipeForm.
