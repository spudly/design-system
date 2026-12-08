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

Open in `Views/Eciperay/RecipeImageCropView`: Default; WithError; and Applying.

1. Default: the "Crop image" dialog renders the image in a
   frame at the image's own aspect ratio, filled edge to
   edge, with the crop box over it — positioned and sized as
   the same fraction of the frame as the crop rectangle is
   of the image — and its resize handle at the box's
   bottom-right corner. The instructions line sits under the
   title; the move and resize buttons sit under the frame.
2. Move left / right / up / down steps the box in that
   direction; Grow and Shrink step its size; the box never
   leaves the frame. In a host, dragging the box moves it
   and dragging its corner handle resizes it.
3. WithError: the host's crop error renders as an error
   alert above the Cancel crop / Apply crop row.
4. Applying: the apply action reads "Cropping…", every
   action is disabled, and dismissing the dialog does
   nothing while the crop is in flight.
5. Every story: each action is reachable and activatable by
   keyboard alone, with a visible focus indication; the
   image is announced as "Image to crop", the box as "Crop
   area", and the handle as "Resize crop area handle".

**Run when:** `src/views/eciperay/RecipeImageCropView.tsx` or
its stories.
