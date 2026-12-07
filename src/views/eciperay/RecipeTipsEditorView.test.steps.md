---
component: RecipeTipsEditorView
run_when:
  - "src/views/eciperay/RecipeTipsEditorView.tsx or its stories."
---

# RecipeTipsEditorView — manual test steps

Colocated manual test steps for `src/views/eciperay/RecipeTipsEditorView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeTipsEditorView

Open in `Views/Eciperay/RecipeTipsEditorView`: Default; Empty; SingleTip; and WithoutIntents.

1. Default: the "Tips" section label renders with the "+ Add"
   action in its label row; three tips render in order, each
   with one text field, a drag grip, and a Remove action to
   the right of its field in the same row.
   There are no Move up / Move down buttons.
2. Typing in a tip field updates only that tip; dragging a tip
   by its grip (in a host drag container) reorders it — its
   field and actions move with it; Remove drops its tip;
   + Add appends an empty tip row.
3. Empty: "No tips yet" renders in place of rows; the + Add
   action stays.
4. SingleTip: the one tip renders with its drag grip and
   Remove action.
5. WithoutIntents: no add or remove actions render and the
   tip fields are not editable.
6. Every story: each field and action is reachable and
   activatable by keyboard alone, with a visible focus
   indication, and is announced by its position-built name
   ("Tip 1", "Remove tip 3", …).

**Run when:** `src/views/eciperay/RecipeTipsEditorView.tsx` or
its stories.
