---
component: NavIconView
run_when:
  - "src/views/shared/NavIconView.tsx, its stories, AppTopBar's navItemIconsByKind map, or a changeset naming the nav icon."
---

# NavIconView — manual test steps

Colocated manual test steps for `src/views/shared/NavIconView.tsx` (design-system #1093).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## NavIconView

Open in `Views/Shared/NavIconView`: AllKinds, TabBarTints.

1. AllKinds: eight glyphs render — Home / Recipes / Meals /
   Add / Feedback / Profile / Shared / Tags — each the same
   glyph the web top bar (AppTopBar) shows for that nav kind.
2. TabBarTints: the active Recipes glyph carries the primary
   tint, the inactive Home / Profile glyphs the muted tint,
   all at the same size.

**Run when:** `src/views/shared/NavIconView.tsx`, its
stories, AppTopBar's `navItemIconsByKind` map, or a changeset
naming the nav icon.
