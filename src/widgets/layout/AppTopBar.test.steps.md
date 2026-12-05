---
component: AppTopBar
run_when:
  - "src/pages/eciperay/AppShellPage.tsx, src/pages/memorize/TabbedShellPage.tsx, src/widgets/layout/AppTopBar.tsx, their stories, or a changeset naming any of them. (namely: AppShellPage, TabbedShellPage, AppTopBar)"
---

# AppTopBar — manual test steps

Colocated manual test steps for `src/widgets/layout/AppTopBar.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## App shells (AppShellPage, TabbedShellPage, AppTopBar)

Open in `Pages/Eciperay/AppShellPage`: Default, NoIcons,
LinkActions, NoFooter, ChunkFailedContent;
`Pages/Memorize/TabbedShellPage`: TabbedShell.

1. AppShellPage Default: the top bar shows the Eciperay
   wordmark (a real link home), the seven nav items with their
   icon glyphs left of their labels, and Recipes — the active
   item — filled in the primary treatment with its label in
   on-primary ink; the other items are muted. Exactly one item
   reads as current. The Sign out action sits at the bar's
   right, and the BigFooter band closes the page.
2. NoIcons: the same nav renders label-only, with no glyph
   gaps. LinkActions: Sign in / Create account render as real
   links carrying their hrefs. NoFooter: no footer band
   renders and no space is reserved for one.
3. ChunkFailedContent: the failed page surface is replaced by
   the boundary's fallback (error alert + Reload the app)
   while the top bar and footer stay in place and usable.
4. TabbedShellPage TabbedShell: the header is the same top
   bar — the app title in the brand treatment, no nav, no
   actions — above the tab bar; the shells are one chrome.
5. Phone width (#564, #1066): open `Widgets/AppTopBar`
   PhoneWidthNav (390px frame, 6-item nav) — the header is a
   SINGLE row that does not wrap: the brand shows its mark
   only (no wordmark), the nav is icon-only, every link
   including Profile is fully visible, and the page does not
   scroll sideways. Repeat with PhoneWidthNav430 (430px
   frame).
6. Nav centering (#627): on desktop-width stories, each nav
   item's glyph is centered over its label — glyph and label
   share one vertical axis for every item, active and
   inactive.
7. Collapsing search (#1066): open PhoneWidthWithSearch
   (390px frame) — the search renders as a search icon in
   the row, right-aligned with the icon-only Sign out. Tap
   it: the field animates open from zero width across the
   whole bar (no field outline), covering the brand, nav,
   and actions, and takes focus; the icon inside the field
   is the same search icon as the trigger. Blur the field
   (tap elsewhere): it animates back to the icon and the
   row returns.
8. Compact widths (#1066 review round): open
   TabletWidthWithSearch (869px frame) and
   NarrowWidthWithSearch (745px frame) — at both widths the
   nav is icon-only (no label wraps), Sign out is icon-only
   and overlaps nothing, the brand mark lines up with the
   icons on the row's vertical axis, and the empty space is
   split between the brand and the nav instead of sitting
   entirely right of the nav. On desktop-width stories Sign
   out shows its log-out glyph beside its label.

**Run when:** `src/pages/eciperay/AppShellPage.tsx`,
`src/pages/memorize/TabbedShellPage.tsx`, `src/widgets/layout/AppTopBar.tsx`,
their stories, or a changeset naming any of them.
