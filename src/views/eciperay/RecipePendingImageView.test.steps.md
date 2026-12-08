---
component: RecipePendingImageView
run_when:
  - "src/views/eciperay/RecipePendingImageView.tsx or its stories."
---

# RecipePendingImageView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipePendingImageView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipePendingImageView

Open in `Views/Eciperay/RecipePendingImageView`: Default; and WithoutCrop.

1. Default: the "Recipe image" dialog renders the picked
   image's preview with Use image, Crop image, and Discard
   actions.
2. Use image reports the use intent; Crop image reports the
   crop intent; Discard — and dismissing the dialog (Escape
   or the overlay) — reports the discard intent.
3. WithoutCrop: only Use image and Discard render; no crop
   action is offered.
4. Every story: each action is reachable and activatable by
   keyboard alone, with a visible focus indication, and the
   preview image is announced as "Recipe preview".

**Run when:** `src/views/eciperay/RecipePendingImageView.tsx` or
its stories.
