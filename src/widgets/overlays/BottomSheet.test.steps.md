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
   children stacked under the heading, a gray drag handle
   INSIDE the panel's top surface (within the sheet container,
   not above its top edge), and the page dimmed behind the
   Dialog-style scrim (gray10 at half opacity).
2. The sheet dismisses by tapping the dimmed overlay or
   swiping the panel down — each returns focus to the trigger.
   There is no Done button.
2a. Android (#1116): open the sheet in the Android app (or an
   Android emulator) and confirm the panel surface is flush
   with the physical bottom edge of the screen — no dimmed
   page content visible below the panel. Web/Storybook
   rendering is not evidence for this step.
3. Keyboard: Tab order inside the sheet follows the children's
   order; Escape dismisses.

**Run when:** `src/widgets/overlays/BottomSheet.tsx`, its stories,
the pages that compose BottomSheet (RecipeDetailPage), or a
changeset naming BottomSheet.
