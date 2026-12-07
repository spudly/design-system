---
component: AppShellPage
run_when:
  - "src/pages/eciperay/AppShellPage.tsx, src/pages/memorize/TabbedShellPage.tsx, src/widgets/layout/AppTopBar.tsx, their stories, or a changeset naming any of them. (namely: AppShellPage, TabbedShellPage, AppTopBar)"
---

# AppShellPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/AppShellPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## App shells (AppShellPage, TabbedShellPage, AppTopBar)

Open in `Pages/Eciperay/AppShellPage`: Default, NoIcons,
LinkActions, NoFooter, ChunkFailedContent, WithNotice,
WithNoticeAction, WithConsentBanner, WithInstallBanner,
WithBanners;
`Pages/Memorize/TabbedShellPage`: TabbedShell, WithNotice,
WithNoticeAction, WithConsentBanner, WithInstallBanner.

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
5. WithNotice (#765, both shells): the notice message renders
   between the top bar and the page content and is announced
   (polite live region); the content stays visible and usable
   underneath. WithNoticeAction: a "Try again" button renders
   with the message and activating it fires the host's
   callback. Without a notice supplied, no notice row renders.
6. Banners (#879, both shells): WithConsentBanner — the
   consent banner pins to the bottom of the viewport with its
   message, its privacy-policy link (a real link), and Decline
   / Accept buttons that fire the host's callbacks.
   WithInstallBanner — the install banner renders in flow at the top of
   the viewport with its message, its app-store links (real
   links), and a dismiss button that fires the host's
   callback. WithBanners (AppShellPage): both banners render
   at once — the install banner in flow at the top, the consent
   banner pinned to the bottom edge. Without banner data
   supplied, neither banner renders.
7. Contextual header switch (#1069): ContextualHeaderDesktopWeb
   (desktop web width, contextual + standard header data
   supplied) — the standard brand/nav/actions header renders
   and no slim bar appears. ContextualHeaderMobileWeb (phone
   web width, same data) — the slim bar (back link + "Recipe"
   title + share/favorite) renders instead. On native the slim
   bar renders at any width. A page supplying a contextual
   header with no brand data (ContextualHeader) shows the slim
   bar at every width, and a page with no contextual header is
   unchanged.

**Run when:** `src/pages/eciperay/AppShellPage.tsx`,
`src/pages/memorize/TabbedShellPage.tsx`, `src/widgets/layout/AppTopBar.tsx`,
their stories, or a changeset naming any of them.
