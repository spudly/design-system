---
component: Snackbar
run_when:
  - "src/widgets/feedback/Snackbar.tsx, its stories, or a changeset naming Snackbar."
---

# Snackbar — manual test steps

Colocated manual test steps for `src/widgets/feedback/Snackbar.tsx` (design-system #969).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## Snackbar

Open in `Widgets/Feedback & Loading/Snackbar`: Default, ActionOnly,
LongMessage, Closed.

1. Default: the panel sits anchored at the bottom of the story
   frame, inset from the edges; the message, the Undo action, and
   the Dismiss control are all visible with nothing overlapping.
2. Default: pressing Undo and Dismiss each fire their callback
   (the host owns what happens next — the panel itself does not
   hide, because visibility is the host's `open` state).
3. LongMessage: the message wraps inside the panel and the two
   controls stay reachable — the row wraps rather than pushing
   the controls off the panel.
4. Closed: nothing renders — a closed snackbar leaves no panel,
   no message, and no controls in the frame.

**Run when:** `src/widgets/feedback/Snackbar.tsx`, its stories, or a
changeset naming Snackbar.
