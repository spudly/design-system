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

Open in `Views/Eciperay/RecipePendingImageView`: WithSelection; PortraitSelection; and NoSelection.

1. WithSelection: the modal titled "Use this photo?" shows the
   selected photo filling the preview frame, with Discard
   (danger), Crop photo (secondary), and Use photo (primary)
   actions in the footer; choosing an action updates the
   "Last chosen" line to that action's name.
2. PortraitSelection: the preview frame settles to the
   portrait image's ratio within the hero bounds and the
   image fills it without distortion.
3. NoSelection: the dashed empty frame reads "No photo
   selected"; Use photo and Crop photo render disabled and
   Discard photo stays available.
4. Every story: each action is reachable and activatable by
   keyboard alone, with a visible focus indication, and is
   announced by its label; Escape dismisses the modal and
   focus returns to the control that opened it.

**Run when:** `src/views/eciperay/RecipePendingImageView.tsx` or
its stories.
