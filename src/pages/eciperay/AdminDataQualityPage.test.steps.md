---
component: AdminDataQualityPage
run_when:
  - "src/pages/eciperay/AdminDataQualityPage.tsx, its stories, or a changeset naming AdminDataQualityPage."
---

# AdminDataQualityPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/AdminDataQualityPage.tsx` (design-system #1001).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## AdminDataQualityPage

Open in `Pages/Eciperay/AdminDataQualityPage`: WithRows, EditingProvenance, FailingActions, InFlight, Succeeded, Loading, Empty.

1. WithRows: rows are grouped under issue-kind headings; the
   private row with no provenance shows Generate image and
   Reword, and its Make public button is disabled with the
   "Set provenance first" note. The cookbook row offers Run
   linking and its missing-ingredient warning is a link into
   the editor.
2. EditingProvenance: the provenance editor is open — changing
   the source to "Imported from a URL" reveals the URL detail
   field and Save stays disabled until a valid http(s) URL is
   entered; "Imported from a cookbook photo" reveals a
   free-text Cookbook field.
3. FailingActions: the "Couldn't generate the image" failure
   toast is showing from the first frame (seeded), anchored at
   the bottom of the viewport, and there is no error alert at
   the top of the page; pressing another action shows the
   toast naming that failed operation, and the row's warnings
   and data are unchanged.
4. InFlight: the first row's Generate image button is
   disabled and shows a spinner in its icon slot, left of the
   unchanged "Generate image" label; the row's other actions
   stay enabled. Succeeded: the in-page "Image generated."
   toast is showing from the first frame (seeded), and there
   is no success alert at the top of the page.
5. Loading shows skeleton rows and no real recipe names;
   Empty shows the "No recipes need attention." state.

**Run when:** `src/pages/eciperay/AdminDataQualityPage.tsx`, its stories, or a changeset
naming AdminDataQualityPage.
