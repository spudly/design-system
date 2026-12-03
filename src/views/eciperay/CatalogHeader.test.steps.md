---
component: CatalogHeader
run_when:
  - "src/views/eciperay/CatalogHeader.tsx, its stories, the catalog pages, or a changeset naming it. (namely: CatalogHeader, RecipesPage)"
---

# CatalogHeader — manual test steps

Colocated manual test steps for `src/views/eciperay/CatalogHeader.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## CatalogHeader

Open in `Views/Eciperay/CatalogHeader`: Default, Loading,
LoadingOverlay.

1. Default: the title renders as the heading above the composed
   child, left-aligned at the column inset. (Since the #973
   rework the catalog has no filters bar — filtering lives in
   the search query — so the demo's child is a plain hint line
   standing in for whatever a catalog composes under its title.)
2. Loading: the title renders as a skeleton at the heading size;
   the child still renders inside the loading scope.
3. LoadingOverlay: the skeleton overlays the loaded header at
   the same shape and size.

**Run when:** `src/views/eciperay/CatalogHeader.tsx`, its
stories, the catalog pages, or a changeset naming it.
