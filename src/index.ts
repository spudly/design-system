/**
 * Package root (#298, amended by #411): page components, plus the
 * minimal theme/config surface the consumer apps build on.
 *
 * The root entry re-exports the pages barrel, and — Stephen's
 * #411 amendment to the #298 pages-only cut (2026-11-03: "DS
 * should own themes and tamagui configs") — exactly these
 * additions:
 *
 * - the brand themes (`baseTheme`, `eciperayTheme`,
 *   `memorizeTheme`) and their types from src/themes/;
 * - `createTamaguiConfig` from src/tamagui.config.ts, the factory
 *   each app uses to create its own app-level Tamagui config.
 *
 * #438 Part 1 (2026-11-05) adds back exactly the 5 specifiers
 * dispositioned as TOKENS in the Part 0 audit: `tokens` (from
 * src/tokens/) and `warmHarvestTagColors`, `tagColorNames`,
 * `tagColorNameForHex`, and the `TagColorName` type (from
 * src/themes/), which hosts consume as data alongside the themes.
 * Nothing else comes back: no widget components, no icons, no
 * composite (form) components, and no Storybook config factories.
 * There are no subpath exports either — apps consume everything
 * from the package root, full stop.
 *
 * #438's final major (2026-11-07) removes the last named exception:
 * `ChunkErrorBoundary` (and its prop/state types) is no longer
 * exported from the package root. The boundary stays in the repo
 * as an internal view (src/views/) composed by the internal
 * lazy-slot view, so hosts keep the same recovery behavior by
 * passing lazy components into pages — they just no longer
 * import the boundary themselves.
 *
 * #539 (2026-11-08, approved plan) adds the voice-as-theme surface
 * beside the #411 additions: `VoiceProvider`, `useVoice`, and the
 * `Voice`, `VoiceFormatter`, and `VoiceProviderProps` types from
 * src/voice/ — the DS owns the text system the way it owns themes,
 * so the provider and slot types are part of the published surface.
 *
 * #671 (2026-11-16, Stephen's Option A decision on eciperay #555)
 * added a minimal, named exception to the #298 pages-only rule:
 * the two sortable row views (plus their prop types) were
 * exported from the package root so a native host could compose
 * sortable ingredient/instruction rows the way the web host does.
 *
 * #876 (2026-11-26, approved plan) added one more named
 * exception of the same kind: `FeedbackBubbleView` (plus its
 * prop type), the floating feedback bubble + panel a host
 * composed around its own feedback form.
 *
 * #982 (2026-12-03) added the same kind of named exception:
 * the flex-fill swipe shell view (plus its prop type) a host
 * composed around a full-screen page.
 *
 * #983 (2026-12-04) added the same kind of named exception:
 * the drag-activator view (plus its prop types), the drag-
 * activator button a host's drag container activated.
 *
 * #1046 (2026-12-05) removes the #671, #982, and #983
 * exceptions: a host-usage audit found no consumer of any of
 * the four views those issues exported in either host —
 * the drag-and-drop and sortable surfaces are composed
 * inside DS pages now. The four views stay in the repo as
 * internal building blocks (src/views/); only the published
 * surface shrinks.
 *
 * #1046's second tranche removes the last view exception,
 * the #876 one: AppShellPage renders FeedbackBubbleView
 * itself from its `feedbackBubble` prop — the bubble's
 * open state and toggle cross as data and a bare callback,
 * and the host's feedback form crosses as the slot — the
 * #879 pattern the shell already uses for its banners, and
 * the #438 precedent of hosts passing components into pages
 * instead of importing the surface. The view stays in the
 * repo as an internal building block (src/views/). The
 * #298 pages-only rule now holds with zero view exceptions.
 *
 * #1093 (2026-12-07, Stephen's direction on eciperay #891)
 * adds back exactly one named exception of the same kind:
 * `NavIconView` (plus its prop type), the per-tab icon a
 * react-navigation host renders inside the library's own
 * `tabBarIcon` slot — chrome no DS page composes, so the
 * #1046 shell-renders-it pattern cannot reach it. The host
 * passes the nav item's semantic kind (the same kind web's
 * AppTopBar items carry) and the DS selects and renders
 * the glyph, so the native tab bar shows the same icons
 * as web. No icon name, icon component, or glyph data is
 * exported with it.
 *
 * Widgets, icons, and the Storybook factories remain in the repo
 * as internal building blocks (src/widgets, src/icons,
 * src/tamagui.config.ts) that the pages are composed from and that
 * this repo's own Storybook apps and tests reach by relative path;
 * they are not part of the published package surface.
 *
 * #1150 (2026-12-09, Stephen's #1137 direction) supersedes the
 * #298 pages-only freeze for the widget layer only: the root
 * entry now also re-exports the widgets barrel, so hosts
 * migrating pages in can import the widgets those pages compose
 * directly from the package root. This is additive — the page
 * exports above are unchanged. Icons and views remain internal
 * (except the existing named exceptions above, such as
 * `NavIconView`), and the Storybook factories remain internal
 * as well.
 *
 * The host-inlining tranche for #1162/#1164 (2026-12-11)
 * completes the #1150 direction for the remaining layers the
 * migrated pages compose, as named exceptions of the same kind
 * as `NavIconView`: the shared views the shell and migrated
 * pages render (`LazySlot`, `StatusMessage`, `ConsentBannerView`,
 * `FeedbackBubbleView`, `InstallBannerView`, `TabBarView`,
 * `EmptyState`, `SwipeShellView`) and the page-fragment views
 * the import and admin pages compose (`ConfirmActionView`,
 * `RecipePreviewView`, `ScaledIngredientsView`), each with its
 * prop types; the loading-scope context (`LoadingScope`,
 * `useLoadingScope`, `LoadingScopeProps`) the pages wrap their
 * loading regions in; and the `BrandMarkName` type the shell
 * page's brand prop carries. `FeedbackBubbleView` and
 * `SwipeShellView` return here after #1046 removed them as dead
 * exceptions — the inlining program is the consumer that audit
 * found missing. The views and icons barrels themselves stay
 * internal; only these named pieces join the surface, so a host
 * can inline a migrated page against the root alone. This is
 * additive — no existing export changes or goes away.
 *
 * Note the superseded invariant: the root entry used to stay
 * importable in plain Node, which is why pages used to live
 * behind a subpath. Under the pages-only contract the root IS
 * the pages entry, and page components may import react-native.
 */
export * from "./pages/index.js";
export * from "./widgets/index.js";
export { tokens } from "./tokens/index.js";
export { baseTheme, eciperayTheme, memorizeTheme } from "./themes/index.js";
export {
  tagColorNames,
  warmHarvestTagColors,
  tagColorNameForHex,
  type TagColorName,
} from "./themes/index.js";
export type { Theme, SemanticColors, EciperayTheme, MemorizeTheme } from "./themes/index.js";
export { createTamaguiConfig } from "./tamagui.config.js";
export { VoiceProvider, useVoice, type Voice, type VoiceFormatter, type VoiceProviderProps } from "./voice/index.js";
export { NavIconView, type NavIconViewProps } from "./views/shared/NavIconView.js";
export { LazySlot, type LazySlotProps } from "./views/shared/LazySlot.js";
export { StatusMessage, type StatusMessageProps } from "./views/shared/StatusMessage.js";
export {
  ConsentBannerView,
  type ConsentBannerViewProps,
} from "./views/shared/ConsentBannerView.js";
export {
  FeedbackBubbleView,
  type FeedbackBubbleViewProps,
} from "./views/shared/FeedbackBubbleView.js";
export {
  InstallBannerView,
  type InstallBannerViewProps,
} from "./views/shared/InstallBannerView.js";
export {
  TabBarView,
  type TabBarViewPresentation,
  type TabBarViewProps,
  type TabBarViewTab,
  type TabBarViewTabType,
} from "./views/shared/TabBarView.js";
export { EmptyState, type EmptyStateProps } from "./views/shared/EmptyState.js";
export { SwipeShellView, type SwipeShellViewProps } from "./views/shared/SwipeShellView.js";
export {
  ConfirmActionView,
  type ConfirmActionViewProps,
} from "./views/eciperay/ConfirmActionView.js";
export {
  RecipePreviewView,
  type RecipePreviewViewProps,
} from "./views/eciperay/RecipePreviewView.js";
export {
  ScaledIngredientsView,
  type ScaledIngredientsViewProps,
} from "./views/eciperay/ScaledIngredientsView.js";
export {
  LoadingScope,
  useLoadingScope,
  type LoadingScopeProps,
} from "./contexts/LoadingScope.js";
export type { BrandMarkName } from "./icons/BrandMark.js";
