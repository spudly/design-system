---
component: BottomSheet
run_when:
  - "src/widgets/overlays/BottomSheet.tsx, its stories, the pages that compose BottomSheet (RecipeDetailPage), or a changeset naming BottomSheet."
---

# BottomSheet — manual test steps

Colocated manual test steps for `src/widgets/overlays/BottomSheet.tsx` (design-system #1067).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## BottomSheet

Open in `Widgets/Overlays & Disclosure/BottomSheet`: Default.

1. Pressing "Open sheet" opens the sheet anchored to the bottom
   edge of the screen, titled "Servings & scale", with the
   children stacked under the heading.
2. The sheet dismisses three ways: tapping the dimmed overlay,
   swiping the panel down, and the host's Done control — each
   returns focus to the trigger.
3. Keyboard: Tab order inside the sheet follows the children's
   order; Escape dismisses.

**Run when:** `src/widgets/overlays/BottomSheet.tsx`, its stories,
the pages that compose BottomSheet (RecipeDetailPage), or a
changeset naming BottomSheet.
