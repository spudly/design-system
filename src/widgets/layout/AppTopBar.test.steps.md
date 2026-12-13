---
component: AppTopBar
run_when:
  - "src/widgets/layout/AppTopBar.tsx, its stories, or a changeset naming it. (namely: AppTopBar)"
---

# AppTopBar — manual test steps

Colocated manual test steps for `src/widgets/layout/AppTopBar.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## AppTopBar

Open in `Widgets/AppTopBar`: Default, LabelOnlyNav.

1. Default: the top bar shows the Eciperay
   wordmark (a real link home), the seven nav items with their
   icon glyphs left of their labels, and Recipes — the active
   item — filled in the primary treatment with its label in
   on-primary ink; the other items are muted. Exactly one item
   reads as current. There is NO sign-out in the header
   (it lives at the bottom of the profile page); Profile
   renders as an Avatar link at the bar's right.
2. LabelOnlyNav: the same nav renders label-only, with no glyph
   gaps.
3. Phone width (#564, #1066): open `Widgets/AppTopBar`
   PhoneWidthNav (390px frame, 6-item nav) — the header is a
   SINGLE row that does not wrap: the brand shows its mark
   only (no wordmark), the nav is icon-only, every link
   including Profile is fully visible, and the page does not
   scroll sideways. Repeat with PhoneWidthNav430 (430px
   frame).
4. Nav centering (#627): on desktop-width stories, each nav
   item's glyph is centered over its label — glyph and label
   share one vertical axis for every item, active and
   inactive.
5. Collapsing search (#1066): open PhoneWidthWithSearch
   (390px frame) — the search renders as a search icon in
   the row, right-aligned with the Profile Avatar link. Tap
   it: the field animates open from zero width across the
   whole bar (no field outline), covering the brand, nav,
   and actions, and takes focus; the icon inside the field
   is the same search icon as the trigger. Blur the field
   (tap elsewhere): it animates back to the icon and the
   row returns.
6. Compact widths (#1066 review round): open
   TabletWidthWithSearch (869px frame) and
   NarrowWidthWithSearch (745px frame) — at both widths the
   nav is icon-only (no label wraps) and CENTERED between
   the brand and the search / profile group, nothing
   overlaps, and the brand mark, the nav icons, the search
   icon, and the Profile Avatar all line up on the row's
   one vertical axis (every header box is 48px). On
   desktop-width stories the nav is likewise centered
   between the wordmark and the search / profile group, and
   Profile is the Avatar at the bar's right — no sign-out
   anywhere in the header.

**Run when:** `src/widgets/layout/AppTopBar.tsx`,
its stories, or a changeset naming it.
