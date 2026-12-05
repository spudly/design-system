---
component: HostActionButtonView
run_when:
  - "src/views/shared/HostActionButtonView.tsx or its stories."
---

# HostActionButtonView — manual test steps

Colocated manual test steps for `src/views/shared/HostActionButtonView.tsx` (design-system #1056).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## HostActionButtonView

Open in `Views/Shared/HostActionButtonView`: Primary; Secondary; Danger; Disabled; and LinkForm.

1. Primary: "Use photo" renders as a filled primary button and
   "Crop photo" as a secondary button below it; pressing either
   updates the "Last pressed" line to that action's name.
2. Secondary: the button renders with the secondary treatment
   (light fill, visible border) and its label is legible.
3. Danger: "Discard photo" renders with the danger treatment.
4. Disabled: "Use photo" renders dimmed and pressing it does
   nothing.
5. LinkForm: the control is a real link to /recipes — it can be
   focused and followed by keyboard, and is announced as a link,
   not a button.
6. Every story: each button is reachable and activatable by
   keyboard alone, with a visible focus indication, and is
   announced by its label.

**Run when:** `src/views/shared/HostActionButtonView.tsx` or
its stories.
