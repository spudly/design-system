---
component: SwipeShellView
run_when:
  - "src/views/shared/SwipeShellView.tsx or its stories."
  - "src/pages/eciperay/CookingModePage.tsx (its swipe/responder props render through SwipeShellView)."
---

# SwipeShellView — manual test steps

Colocated manual test steps for `src/views/shared/SwipeShellView.tsx` (design-system #982).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## SwipeShellView

Open in `Views/Shared/SwipeShellView`: SwipePanels; and FillOnly.

1. SwipePanels: the panel fills the whole phone frame — no
   unfilled band at the bottom and no overflow past it.
2. SwipePanels: a leftward swipe (or drag) past a short
   threshold advances to the next panel; a rightward swipe
   returns to the previous one; panels clamp at both ends.
3. FillOnly: the content fills the phone frame exactly, as
   in SwipePanels, with no gesture behavior attached.

**Run when:** `src/views/shared/SwipeShellView.tsx` or
its stories.
