---
component: RecipeTipRowView
run_when:
  - "src/views/eciperay/RecipeTipRowView.tsx or its stories."
---

# RecipeTipRowView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeTipRowView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeTipRowView

Open in `Views/Eciperay/RecipeTipRowView`: Default; WithoutDragHandle; and Empty.

1. Default: the tip's text renders in its field, with its drag
   handle beside it and its Remove action to the right of the
   field in the same row — never wrapped below the field.
   There are no Move up / Move down buttons — reordering is
   by drag only.
2. WithoutDragHandle: the field and Remove action render with
   no drag handle.
3. Empty: the field renders empty with its "Tip" placeholder,
   with its drag handle and Remove action.
4. Every story: the field and the Remove action are reachable
   and activatable by keyboard alone, with a visible focus
   indication, and are announced by their position-built names.

**Run when:** `src/views/eciperay/RecipeTipRowView.tsx` or
its stories.
