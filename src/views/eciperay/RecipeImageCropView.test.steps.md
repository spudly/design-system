---
component: RecipeImageCropView
run_when:
  - "src/views/eciperay/RecipeImageCropView.tsx or its stories."
---

# RecipeImageCropView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeImageCropView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeImageCropView

Open in `Views/Eciperay/RecipeImageCropView`: Default; Portrait; WithCropError; and Interactive.

1. Default: the modal titled "Crop photo" shows the photo
   filling the frame at the wide ratio, the crop box drawn
   at the rectangle's percentages with its resize handle at
   the box's bottom-right corner, and Cancel (secondary) and
   Apply crop (primary) actions in the footer.
2. Portrait: the frame settles to the portrait ratio and
   the crop box keeps its percentage position and size
   inside it without distortion.
3. WithCropError: the crop error renders as error text
   below the frame and the crop stays adjustable.
4. Interactive: Move up / down / left / right nudges the
   crop box inside the frame, Grow crop / Shrink crop
   resize it, and the "Last intent" line reports each
   intent; Apply crop and Cancel report their intents too.
5. Every story: each action is reachable and activatable by
   keyboard alone, with a visible focus indication, and is
   announced by its label; Escape dismisses the modal and
   focus returns to the control that opened it.

**Run when:** `src/views/eciperay/RecipeImageCropView.tsx` or
its stories.
