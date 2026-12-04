---
component: MealPlanPickerPanel
run_when:
  - "src/widgets/overlays/MealPlanPickerPanel.tsx, its stories, or a changeset naming MealPlanPickerPanel."
---

# MealPlanPickerPanel — manual test steps

Colocated manual test steps for `src/widgets/overlays/MealPlanPickerPanel.tsx` (design-system #986).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## MealPlanPickerPanel

Open in `Widgets/Overlays & Disclosure/MealPlanPickerPanel`:
EntryPicker, EntryPickerSearching, EntryPickerNoMatches,
MovePickerEntries, MovePickerDays, MovePickerEmpty, Closed,
MoveTrigger.

1. EntryPicker: the panel sits anchored at the bottom of the
   story frame, inset from the edges; the title, the search
   field (holding "chicken"), both recipe rows, and the Cancel
   control are all visible with nothing overlapping.
2. EntryPicker: typing in the search field reports the change
   (the host owns the search — the story's field is a noop, so
   the text stays as passed), and pressing a row or Cancel
   fires its callback without the panel hiding itself
   (visibility is the host's `open` state).
3. EntryPickerSearching: the "Searching…" label replaces the
   option rows — no stale options are selectable while a
   search is in flight.
4. EntryPickerNoMatches: the "No matches found." message shows
   under the search field instead of an empty list.
5. MovePickerDays: Tuesday renders with its "(current day)"
   suffix and does not activate; Friday renders in the
   selected treatment; the title reads "Move “Grilled chicken”
   to…".
6. MovePickerEmpty: the "No entries to move." message shows
   instead of an empty list.
7. Closed: nothing renders — a closed panel leaves no title,
   no options, and no controls in the frame.
8. MoveTrigger: the trigger renders the "Move to day…" label
   as a button (not a link) and pressing it fires its callback.

**Run when:** `src/widgets/overlays/MealPlanPickerPanel.tsx`,
its stories, or a changeset naming MealPlanPickerPanel.
