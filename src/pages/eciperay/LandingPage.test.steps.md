---
component: LandingPage
run_when:
  - "src/pages/eciperay/LandingPage.tsx, its stories, Button's href form, or a changeset naming LandingPage."
---

# LandingPage — manual test steps

Colocated manual test steps for `src/pages/eciperay/LandingPage.tsx` (design-system #530).
Run these at release finalization when a trigger below matches the
release's changed components. The full index lives in
`docs/manual-tests.md` (generated — do not edit it by hand).

## LandingPage

Open in `Pages/Eciperay/LandingPage`: Default, Wide,
WithFourFeatures, WithFourFeaturesWide, WithConsentBanner,
WithBanners.

1. The headline renders centered as the level-1 heading, with
   the muted subtitle centered under it and breathing room
   above the headline.
2. The three CTAs are Button's href form (`<Button href>` —
   the ButtonLink form; there is no CtaLink): the primary CTA
   is the filled brand button link, the two secondaries are
   neutral button links, all real links (role link, their
   hrefs), never buttons. On web in a consumer that compiles Tamagui they sit in one centered row (check in Wide in such a compiled environment); the root Chromatic Storybook runs no Tamagui compiler, so its Wide story may render the CTAs stacked vertically instead — do not report that stacking as a failure there. On native (the RN storybook) they stack
   vertically — the row never wraps two CTAs side by side at
   phone width.
3. Feature cards: in Wide the three cards share one row, each
   with its title as a level-2 heading and the muted
   description under it; in Default (the 430px phone viewport)
   they wrap onto further rows at their 260px basis instead
   of squeezing — three-across cannot fit there.
   Fourth card (#1126): in WithFourFeaturesWide the four
   cards share one row where the row has room for four 260px
   bases, each card the same width, the fourth card's title
   a level-2 heading after the third; at narrower widths
   they wrap two-by-two or stack (WithFourFeatures) instead
   of squeezing. Without `featureFour` the page renders the
   original three cards unchanged.
4. Banners (#879): WithConsentBanner — the consent banner
   pins to the bottom of the viewport with its message, its
   privacy-policy link (a real link), and Decline / Accept
   buttons that fire the host's callbacks. WithBanners — the
   install banner also renders, pinned to the top of the
   viewport, with its message, its app-store links (real
   links), and a dismiss button that fires the host's
   callback. Without banner data supplied, neither banner
   renders.

**Run when:** `src/pages/eciperay/LandingPage.tsx`, its stories,
Button's href form, or a changeset naming LandingPage.
