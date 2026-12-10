---
component: ScaledIngredientsView
run_when:
  - "src/views/eciperay/ScaledIngredientsView.tsx, its stories, or a changeset naming ScaledIngredientsView."
---

# ScaledIngredientsView — manual test steps

Colocated manual test steps for `src/views/eciperay/ScaledIngredientsView.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## ScaledIngredientsView

Open in `Views/ScaledIngredientsView`: OnOverlay.

1. The panel renders on the dark surface with its heading and
   five ingredient lines readable. The story's line set is
   fixed at five, so the scrolls-inside-the-panel behavior
   for longer lists is not exercised by this story.

**Run when:** `src/views/eciperay/ScaledIngredientsView.tsx`, its
stories, or a changeset naming ScaledIngredientsView.
