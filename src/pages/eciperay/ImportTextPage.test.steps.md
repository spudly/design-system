---
component: ImportTextPage
run_when:
  - "src/pages/eciperay/ImportTextPage.tsx, src/pages/eciperay/ImportUrlPage.tsx, src/pages/eciperay/ImportReviewPage.tsx, their stories, or a changeset naming the import pages."
---

# ImportTextPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/ImportTextPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## Import pages (ImportTextPage, ImportUrlPage, ImportReviewPage)

Open in `Pages/Eciperay/ImportTextPage`: Empty, Preloaded, WithError.
Open in `Pages/Eciperay/ImportUrlPage`: Filled, Interactive.
Open in `Pages/Eciperay/ImportReviewPage`: Ready, WithImage.

1. ImportTextPage: the paste field is findable by the accessible
   name "Recipe text" (Storybook accessibility panel or DOM
   `aria-label`), not only by its "Paste your recipe here…"
   placeholder. The Import button stays disabled on blank text.
2. ImportTextPage (Preloaded): the field opens holding the
   supplied `initialText` (the shared-text seed, #956) and the
   Import button is enabled; editing the text and pressing
   Import submits the edited text, exactly as with typed text.
3. ImportUrlPage (Interactive): pressing Enter in the URL field
   increments the "Submitted N times" counter, exactly like
   pressing the Import button; clear the field first and Enter
   does nothing (the counter does not move).
4. ImportReviewPage (WithImage): the render passes `imageAlt`
   (hosts pass the recipe title), which Thumbnail exposes as
   the hero image's accessible name — `role="img"` with an
   `aria-label` on web, the accessibility label on native; the
   Ready render, which passes no image, shows no image at all.

**Run when:** `src/pages/eciperay/ImportTextPage.tsx`,
`src/pages/eciperay/ImportUrlPage.tsx`, `src/pages/eciperay/ImportReviewPage.tsx`,
their stories, or a changeset naming the import pages.
