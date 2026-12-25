---
component: RootHeaderBar
run_when:
  - "src/widgets/layout/AppTopBar.tsx (RootHeaderBar), its stories, or a changeset naming it. (namely: RootHeaderBar, AppTopBar)"
---

# RootHeaderBar — manual test steps

Colocated manual test steps for `RootHeaderBar` in
`src/widgets/layout/AppTopBar.tsx` (design-system #1311).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RootHeaderBar

Open in `Widgets/Layout & Structure/RootHeaderBar`: Default, SelectedToggle, TogglesOnly, TitleOnly, PhoneWidth.

1. Default: the bar shows the root title "Recipes" at the left
   and, in the right-hand group on the same 48px axis, the
   "Swipe deck" toggle (glyph + label) and the search-icon
   trigger whose accessible name is "Search recipes". Tap the
   search trigger: the field replaces the row, focused, with
   the "Search recipes" placeholder. Blur it: the row returns
   with the title, toggle, and trigger.
2. SelectedToggle: the deck toggle renders the pressed
   (selected) treatment and reports the selected state to
   assistive tech.
3. TogglesOnly: no search trigger renders. TitleOnly: the
   title alone renders, with no right-hand group.
4. PhoneWidth (390px frame): title, deck toggle, and search
   trigger stay on one row; nothing wraps or scrolls sideways.
