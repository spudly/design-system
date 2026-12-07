---
component: RecipeDetailPage
run_when:
  - "src/pages/eciperay/RecipeDetailPage.tsx, its stories, or a changeset naming RecipeDetailPage."
  - "src/views/eciperay/RecipeOverviewPanel.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeOverviewPanel."
  - "src/views/eciperay/RecipeIngredientsPanel.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeIngredientsPanel."
  - "src/widgets/data/StepList.tsx, its stories, RecipeDetailPage, or a changeset naming StepList."
  - "src/views/eciperay/RecipeCommentsView.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeCommentsView."
  - "src/views/eciperay/RecipeSharingView.tsx, its stories, RecipeDetailPage, or a changeset naming RecipeSharingView."
  - "src/views/eciperay/ConfirmActionView.tsx, its stories, RecipeDetailPage, or a changeset naming ConfirmActionView."
  - "src/widgets/actions/ButtonRow.tsx, its stories, the pages that compose ButtonRow (MemorizeReviewPage, MyVersesPage, MealPlanDetailPage), RecipeDetailPage's guest-mode CTA bar, or a changeset naming ButtonRow."
  - "src/widgets/content/MessageCard.tsx, its stories, RecipeDetailPage's notFound and unavailable states, or a changeset naming MessageCard."
  - "src/widgets/layout/ScrollShell.tsx, its stories, RecipeDetailPage's guest mode, or a changeset naming ScrollShell."
  - "src/widgets/form/RatingStars.tsx, its stories, RecipeDetailPage's hero ratings overlay, or a changeset naming RatingStars."
---

# RecipeDetailPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/RecipeDetailPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## RecipeDetailPage

Open in `Pages/Eciperay/RecipeDetailPage`: Default, Minimal, CreateDraft,
Loading, Ingredients, Instructions, CookHistory, CookLogFormOpen, Nutrition,
SharingAndComments, VersionsHistory, RestoreConfirmationOpen,
VersionsHistoryReadOnly.

1. The overview action row: Print and Share render as **real icons**
   (printer / share-2 from the DS internal icons module) in the same neutral
   button treatment as Edit (Delete renders in the danger
   treatment and is not part of this comparison) — no emoji or text glyphs, no
   color-rendered printer.
2. Tags render as bordered Badge pills whose border matches the tag
   label color.
3. CookLogFormOpen: the text stand-in "Cook log form renders
   here (app-side fixture stand-in)" replaces the "Log a cook"
   button in the section — there is no form, rating stars, or
   fields to check in this story.
4. CreateDraft: the recipe is Perfected and has no existing draft,
   so the overview action row's "Edit draft" is the create-a-draft
   callback form — on web it renders as a **button, not an anchor**
   (there is no draft to link to yet; the host creates one, then
   navigates). In Default, where a draft exists, "Edit draft"
   renders as a link carrying the existing draft's href.
5. VersionsHistory: the History section lists the version rows
   newest-first — v3 marked "Current" with no Restore action,
   v2 and v1 each with a Restore button; v1's row falls back to
   its date label because it has no edit name.
   RestoreConfirmationOpen: the "Restore this version?"
   confirmation dialog is open over the page with Restore in
   the primary treatment. VersionsHistoryReadOnly: the same
   rows render with no Restore buttons (no restore callback
   was supplied).
6. SharingAndComments: the Sharing card renders in the overview
   after the lifecycle section (visibility radio group with the
   Unlisted option selected, share-link row with Rotate and Copy
   buttons), and the Comments card renders in the details stack —
   two comments (the stale one carrying its warning marker) and
   NO composer (#1067: comments render only when the recipe has
   them, and writing one happens in the host's log-a-cook flow).
7. Ratings overlay (#1067): ONE bare star row sits INSIDE the
   hero image's top-right corner, close to the corner and fully
   contained with clear space from the top and right edges —
   the personal row (4 stars, dark-outlined so it reads over
   the photo); the community average (4.6) renders only when
   there is no personal rating. No pane and no text; there is
   no ratings card anywhere in the scroll. Pressing the row
   opens the cook-log form (the story's host wiring).
8. Servings badge + sheet (#1067): the Ingredients heading carries
   a "4 servings" badge (the pressable Badge form) at its right
   and NO in-flow stepper or
   scale row renders anywhere. Pressing the badge opens the
   "Servings & scale" bottom sheet: Feather circled −/+ icons
   around an editable servings input — bold, with no background
   or border (type 84 and commit — the
   ingredient quantities update), and the scale row below:
   ½×/1×/2× presets, a dynamic button (resting at 3×, selected
   whenever the factor is not exactly a preset — set servings
   to 32 on the 4-serving recipe and it shows "4×" selected),
   and a circled + button that increments servings by the base
   amount (the dynamic button then shows "5×"). There is no
   Custom option and no Done button: tapping the scrimmed
   overlay dismisses the sheet and returns focus to the badge.

**Run when:** `src/pages/eciperay/RecipeDetailPage.tsx`, its stories, or a
changeset naming RecipeDetailPage.

## RecipeDetailPage — guest mode

Open in `Pages/Eciperay/RecipeDetailPage`: SignedOut, SignedInNonOwner,
CommentsAsData, SignedOutMinimal, SignedOutIngredients,
NotFound, Unavailable.

1. One scroll, no tab bar: overview, Ingredients, Instructions,
   and the comments section (when the recipe has comments) are
   all reachable by scrolling the SignedOut story — nothing is
   hidden behind a tab.
2. No CTA card anywhere (#974): neither SignedOut nor
   SignedInNonOwner shows a sign-up / save-a-copy / get-the-app
   card — the guest composition is overview, Ingredients,
   Instructions, tags, comments, and the cooking-tip lines
   last. The hero carries the ratings overlay (#1067): one
   row only — the small community row when signed out (no
   personal rating) and the viewer's 4 stars in
   SignedInNonOwner. There is no ratings card.
3. NotFound shows the card "Recipe not found" / "This recipe may
   be private or no longer available.", centered horizontally
   and vertically on the surface; Unavailable shows "Recipe
   unavailable" / "This recipe link is invalid or has expired."
4. Overview: on SignedOut the hero photo renders first, then
   the stat pill, the serif title, and the description stack
   — 16px between blocks — with NO tag row in the overview
   (#974: the tag pills render below the Instructions, carrying
   their named colors). SignedOutMinimal shows the
   Servings stat pill and the title only: no description,
   Prep/Cook stats, or tag row.
5. Ingredients: the SignedOutIngredients story opens with the
   "Heavy cream" row already marked missing — the row is dimmed
   and the substitutions panel shows below the list. Tapping
   the row clears the missing mark (the dim and the panel
   disappear); tapping it again restores them. The servings
   badge at the Ingredients heading opens the "Servings & scale"
   bottom sheet (#1067): the Feather circled −/+ icons and the
   bold, backgroundless, borderless editable servings input, and the Scale row below —
   the selected scale is primary-filled; the dynamic button
   shows the current factor (a precomposed fraction glyph when
   one exists, else a nearest-tenth decimal, "~"-prefixed when
   inexact) and is selected whenever the factor is not exactly
   ½×, 1×, or 2×; the circled + button increments servings by
   the base amount.
6. Instructions: steps render as flat numeral rows (an orange
   numeral and period beside the body — the #721 presentation,
   no card highlight), in step-number order.
7. CommentsAsData: the comments section renders from the
   `comments` data prop — a Comments card listing the two
   fixture comments, with no composer (#1067). A recipe with
   no comments renders no comments section at all.

**Run when:** `src/pages/eciperay/RecipeDetailPage.tsx` in its
guest mode, its guest stories, the recipe panels the guest mode
composes (RecipeOverviewPanel, RecipeIngredientsPanel,
StepList), or a changeset naming the guest mode.

## ButtonRow

Open in `Widgets/ButtonRow`: Default, Equal,
EqualThreeButtons, EqualInCard.

A ButtonRow is a row of action buttons that follows content.
It owns the bar's whole treatment — there are no spacing props
to pass.

1. The button row follows the text at the separation its parent
   supplies (in the story, the wrapping stack's gap — the bar
   itself carries no margin), the two buttons sit 12px apart,
   and at a narrow width the second button wraps onto the next
   line instead of overflowing (MealPlanDetailPage's Shopping
   list / Edit bar and the Memorize card footers are the live
   cases).

With `equal`, the row's buttons share the row's width equally:
the row owns the sizing of every button (flex 1 with a 40%
minimum width), so there are no sizing props to pass.

2. Equal: the two buttons split the row as equal halves at the
   same height, 12px apart, their labels on one line each.
3. EqualThreeButtons: the first two buttons share line 1 as
   equal halves and the third wraps to line 2 at the full row
   width — no line of three thirds, and no label wraps inside
   a button.
4. EqualInCard: the same two-over-one treatment inside the
   card, inset by the card's own padding (the CTA-bar
   composition RecipeDetailPage's guest mode adopts).

**Run when:** `src/widgets/actions/ButtonRow.tsx`, its stories, the
pages that compose ButtonRow (MemorizeReviewPage, MyVersesPage,
MealPlanDetailPage), RecipeDetailPage's guest-mode CTA bar, or a changeset
naming ButtonRow.

## MessageCard

Open in `Widgets/MessageCard`: Default, LongMessage.

A MessageCard is a whole-screen message state: a card carrying
a heading and one explanatory line, centered — horizontally
and vertically — on a surface-filled shell that fills the
story frame's height, inset 16px from the frame's edges. It
owns the whole treatment; the caller supplies only the two
strings.

1. Default: the card sits at the vertical center of the frame
   (not the top), the heading reads centered over the muted
   message line, also centered.
2. LongMessage: the message wraps inside the card and every
   wrapped line stays centered; the card grows taller and
   remains vertically centered.
3. RecipeDetailPage's NotFound and Unavailable stories show
   the identical state in the page's guest treatment.

**Run when:** `src/widgets/content/MessageCard.tsx`, its stories,
RecipeDetailPage's notFound and unavailable states, or a
changeset naming MessageCard.

## ScrollShell

Open in `Widgets/ScrollShell`: Default.

1. The shell's blocks sit 16px from the shell frame's edges
   (the edges of the story's 430px frame — not the Storybook
   canvas edges, which sit a further 24px out from the
   preview's padding) and 16px from each other, on a surface
   background that fills the frame; the content scrolls as
   one region when it overflows.

**Run when:** `src/widgets/layout/ScrollShell.tsx`, its stories,
RecipeDetailPage's guest mode, or a changeset naming ScrollShell.

## RatingStars

Open in `Widgets/Form/RatingStars`: Rated, Unrated, Pressable.

1. Rated shows four filled stars then one gray for the 4 rating.
   RecipeDetailPage's hero overlay (#1067) composes ONE row:
   the personal rating at the large step when present, the
   community average at the small step otherwise, collapsing
   to a single large gray star when neither exists; the hero
   row's stars carry the dark outline so they read over the
   photo.

**Run when:** `src/widgets/form/RatingStars.tsx`, its stories,
RecipeDetailPage's hero ratings overlay, or a changeset naming
RatingStars.

## RecipeOverviewPanel

Open in `Widgets/RecipeOverviewPanel`: Default, Minimal.

1. Default: the hero photo first, then the stat pill (one
   quiet meta pill), the serif display title, the status pill,
   the description, and the tag pills stack — 8px below the
   title, 16px between the other blocks; the tag pills carry
   their named colors. Minimal shows the Servings stat pill
   above the title, then the title and the "Idea" pill only —
   no description, Prep/Cook stats, or tag row.

**Run when:** `src/views/eciperay/RecipeOverviewPanel.tsx`, its
stories, RecipeDetailPage, or a changeset
naming RecipeOverviewPanel.

## RecipeIngredientsPanel

Open in `Views/RecipeIngredientsPanel`: Default, Plain.

1. Default: the servings stepper and the Scale preset row
   fit the width without the Scale row wrapping; the Custom
   button turns into a number input when pressed and, once a
   value is entered and applied by pressing Enter or moving
   focus outside the selector, shows it selected (e.g.
   "4×"). The
   dimmed "heavy cream" row is marked missing and the
   Substitutions panel shows below the list; pressing the
   row clears the dim.
2. Plain: two unadorned rows with hairline separators and no
   substitutions panel.

**Run when:** `src/views/eciperay/RecipeIngredientsPanel.tsx`,
its stories, RecipeDetailPage, or a
changeset naming RecipeIngredientsPanel.

## StepList

Open in `Widgets/StepList`: Default.

1. The first step card is highlighted (primary border and
   tint) on open; pressing another card moves the highlight
   to it. Steps render in step-number order.

**Run when:** `src/widgets/data/StepList.tsx`,
its stories, RecipeDetailPage, or a
changeset naming StepList.

## RecipeCommentsView

Open in `Views/RecipeCommentsView`: WithComposer, Editing,
Empty, Loading, SignedOut.

1. WithComposer: two comments render in the bordered card (the
   stale one with its warning marker), and the composer shows
   an empty field with a disabled Post button.
2. Editing: the first comment renders its inline editor with
   the draft text and Save / Cancel actions. Empty shows
   "No comments yet" with the composer; Loading shows the
   "Comments" heading above a spinner; SignedOut shows the
   comments with no composer.

**Run when:** `src/views/eciperay/RecipeCommentsView.tsx`, its
stories, RecipeDetailPage, or a changeset naming
RecipeCommentsView.

## RecipeSharingView

Open in `Views/RecipeSharingView`: PublicWithConsent, Private.

1. PublicWithConsent: the Public option is selected, the
   discoverability warning shows, the consent checkbox is
   unchecked and **Save visibility is disabled** until it is
   checked; the share-link row (Rotate / Copy) and the public
   permalink row render under the Save button.
2. Private: no warning, no consent checkbox, no permalink row.

**Run when:** `src/views/eciperay/RecipeSharingView.tsx`, its stories,
RecipeDetailPage, or a changeset naming RecipeSharingView.

## ConfirmActionView

Open in `Views/ConfirmActionView`: DeleteConfirmation,
WithError, Notice.

1. DeleteConfirmation: the dialog title is "Delete this
   recipe?" and its description is "This permanently deletes
   the recipe and its cook history."; Cancel in the secondary
   treatment and Delete recipe in the danger treatment;
   keyboard focus lands inside the dialog and Tab cycles
   within it.
2. WithError: the error alert renders inside the dialog above
   the actions. Notice: a single primary OK action, no Cancel.

**Run when:** `src/views/eciperay/ConfirmActionView.tsx`, its stories,
RecipeDetailPage, or a changeset naming ConfirmActionView.
