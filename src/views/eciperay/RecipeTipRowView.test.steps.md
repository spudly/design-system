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

Open in `Views/Eciperay/RecipeTipRowView`: Default; FirstRow; LastRow; and Empty.

1. Default: the tip's text renders in its field, with Move up,
   Move down, and Remove actions all live.
2. FirstRow: Move up renders disabled; Move down and Remove
   stay live.
3. LastRow: Move down renders disabled; Move up and Remove
   stay live.
4. Empty: the field renders empty with its "Tip" placeholder,
   and both move actions render disabled.
5. Every story: the field and each live action are reachable
   and activatable by keyboard alone, with a visible focus
   indication, and are announced by their position-built names.

**Run when:** `src/views/eciperay/RecipeTipRowView.tsx` or
its stories.
