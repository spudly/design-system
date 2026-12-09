---
component: AdminPage
run_when:
  - "src/pages/eciperay/AdminPage.tsx, its stories, or a changeset naming AdminPage."
---

# AdminPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/AdminPage.tsx` (design-system #1111).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## AdminPage

Open in `Pages/Eciperay/AdminPage`: WithSections, Empty, WithoutNav.

1. WithSections: the Admin title and the admin section tabs
   render, with Admin marked current; the Tags and Data
   Quality entries render as link cards showing their label
   and description, and each card is a real link to its
   section.
2. Empty shows the "No admin sections yet." state.
3. WithoutNav lists the sections with no admin tabs.

**Run when:** `src/pages/eciperay/AdminPage.tsx`, its stories, or a changeset
naming AdminPage.
