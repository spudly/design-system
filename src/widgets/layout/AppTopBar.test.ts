/**
 * Contract tests for AppTopBar (#564, #1066): the bar must
 * fit one row at phone widths. #564's wrap-based fix kept the
 * nav shrinkable within the bar; #1066 supersedes the wrap:
 * the bar never wraps, and below its mobile breakpoint it
 * switches form — icon-only nav, mark-only brand, and a
 * collapsing search — measured from the bar's own laid-out
 * width (the Dropdown onLayout precedent), because the DS
 * Tamagui config defines no width breakpoints.
 *
 * The pins read the use sites: #746 (Option B) renders the
 * nav list and the web item's inner stack as Row/Col at their
 * use sites — no styled roots.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode as codeOf, readRepoFile } from "../../../test/sourceRead.js";
import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

const topBar = codeOf("src/widgets/layout/AppTopBar.tsx");
const stories = readRepoFile("src/widgets/layout/AppTopBar.stories.tsx");

void test("the nav list can shrink below its intrinsic width inside the bar (#564)", () => {
  // #746: Row's shrink is flexShrink in the subset's
  // vocabulary; minWidth rides the passthrough. The nav also
  // grows into the bar's leftover space and CENTERS its items
  // in it (#1066 review round 2: the nav is horizontally
  // centered between the brand and the right-hand group, so
  // the empty space splits evenly on both sides of the nav).
  assert.match(topBar, /<Row\s+shrink\s+grow\s+center\s+middle\s+gap="xs"\s+minWidth=\{0\}/);
});

void test("every header box shares the one 48px height, so all glyphs share one vertical axis (#1066 review round 2)", () => {
  // Stephen's review: the logo and the search / action icons
  // sat off the nav icons' axis while the brand and nav
  // frames carried 44px against the Button md frame's 48px.
  // One named height now governs the nav frame, the profile
  // link, the plain-brand rows, and the bar row itself (the
  // header Buttons are 48px by their md size).
  assert.match(topBar, /const APP_TOP_BAR_HEIGHT = 48;/);
  // The nav anchor must be a real flex box: without
  // `display: "flex"` the Tamagui Anchor lays its content
  // out as text and the glyph sits at the frame's top —
  // the misalignment Stephen's round-2 review caught (nav
  // glyph ink sat ~7px above the brand / search / avatar
  // axis in captures; with the flex frame every glyph's ink
  // center lands on the one axis).
  assert.match(topBar, /display: "flex",\s+flexDirection: "row",\s+alignItems: "center",/);
  assert.match(topBar, /minHeight: APP_TOP_BAR_HEIGHT,/);
  assert.match(topBar, /minHeight=\{APP_TOP_BAR_HEIGHT\}/);
  const brandLink = codeOf("src/widgets/actions/BrandLink.tsx");
  assert.match(brandLink, /minHeight: 48,/);
  assert.doesNotMatch(brandLink, /minHeight: 44/);
});

void test("the profile item leaves the nav list and renders as an Avatar link in the right-hand group (#1066 review round 2)", () => {
  // Sign-out is gone from the header (it moves to the
  // profile page, host-side); the profile-kind item renders
  // where sign-out sat, as a link carrying the DS Avatar —
  // never an icon with text.
  assert.match(topBar, /item\.kind === "profile"/);
  assert.match(topBar, /item\.kind !== "profile"/);
  assert.match(topBar, /function ProfileAvatarLink/);
  assert.match(topBar, /<Avatar\s+name=\{item\.avatarName \?\? item\.label\}\s+size=\{32\}/);
  assert.match(topBar, /<ProfileAvatarLink item=\{profileItem\} active=\{profileItem\.id === activeItemId\} \/>/);
  assert.doesNotMatch(topBar, /signOut/);
  assert.doesNotMatch(stories, /\{ id: "sign-out"/);
});

void test("the desktop search field is bounded, so the nav can center before it (#1066 review round 2)", () => {
  assert.match(topBar, /style=\{\{ width: 224 \}\}/);
});

void test("no row in the bar wraps — the header is a single row at every width (#1066)", () => {
  assert.doesNotMatch(topBar, /<Row wrap/);
  assert.doesNotMatch(topBar, /<Row\s+wrap/);
});

void test("the bar measures its own width and engages the mobile form at the breakpoint (#1066)", () => {
  assert.match(topBar, /APP_TOP_BAR_MOBILE_BREAKPOINT = 640/);
  assert.match(topBar, /onLayout=\{\(event\) => \{\s+setBarWidth\(event\.nativeEvent\.layout\.width\);/);
  assert.match(topBar, /barWidth <= APP_TOP_BAR_MOBILE_BREAKPOINT/);
});

void test("compact nav items render icon-only while keeping their accessible names (#1066)", () => {
  // Icon-only engages at the COMPACT breakpoint (920px), not
  // just mobile: at 869px the labeled items wrapped mid-word
  // (Stephen's review), so labels never wrap — the item goes
  // icon-only first, and the label carries a nowrap pin for
  // the widths above the tier.
  assert.match(topBar, /APP_TOP_BAR_COMPACT_BREAKPOINT = 920/);
  assert.match(topBar, /barWidth <= APP_TOP_BAR_COMPACT_BREAKPOINT/);
  assert.match(topBar, /iconOnly=\{isCompact\}/);
  assert.match(topBar, /const showLabel = !iconOnly \|\| glyph === null;/);
  assert.match(topBar, /accessibilityLabel: item\.label/);
  assert.match(topBar, /whiteSpace: "nowrap"/);
});

void test("mobile brand hides the wordmark only when a mark remains (#1066)", () => {
  assert.match(topBar, /const hideWordmark = isMobile && brand\.mark !== undefined;/);
  assert.match(topBar, /hideLabel=\{hideWordmark\}/);
});

void test("mobile search collapses to an icon trigger and expands over the bar, collapsing on blur (#1066)", () => {
  assert.match(topBar, /icon="search"/);
  assert.match(topBar, /setSearchExpanded\(true\)/);
  assert.match(topBar, /onBlur=\{closeSearch\}/);
  assert.match(topBar, /position="absolute"/);
  assert.match(topBar, /style=\{\{\s+top: 0,\s+left: 0,\s+bottom: 0,/);
});

void test("the collapsed search trigger is right-aligned with the header actions (#1066 review round)", () => {
  // One right-hand group (marginLeft auto) carries the
  // search trigger, the actions, and the profile Avatar
  // link, in the same 48px geometry — the search glyph shares
  // the group's row and vertical axis instead of floating
  // beside the nav.
  assert.match(topBar, /const showRightGroup =\s+searchCollapsed \|\| \(actions !== undefined && actions\.length > 0\) \|\| profileItem !== undefined;/);
  assert.match(topBar, /<Row middle gap="s" marginLeft="auto">/);
});

void test("the expanded search animates from zero width to full width and renders outline-free (#1066 review round)", () => {
  // The overlay's width state flips to 100% a frame after
  // mount and back to 0 before unmount; the overlay's style
  // carries the width on a bounce-eased CSS transition, so
  // those flips are the animation. The field row inside
  // keeps the bar's measured width while the overlay clips
  // it, so the transition reveals rather than reflows.
  assert.match(topBar, /setSearchOverlayWidth\("100%"\)/);
  assert.match(topBar, /width: searchOverlayWidth/);
  assert.match(topBar, /transition: "width 320ms cubic-bezier\(0\.34, 1\.3, 0\.64, 1\)"/);
  assert.match(topBar, /style=\{\{ width: barWidth \}\}/);
  // The field inside renders embedded — no border, background,
  // or focus outline of its own.
  assert.match(topBar, /<SearchField\s+ref=\{searchInputRef\}\s+embedded/);
});

void test("header actions carry an icon, icon-only at compact widths (#1066 review round)", () => {
  // An icon-carrying action renders icon + label on desktop,
  // icon alone (label as the accessible name) at compact
  // widths, so it can never overlap the nav at 745px or ~400px.
  assert.match(topBar, /icon\?: IconName;/);
  assert.match(topBar, /action\.icon !== undefined && compact/);
  assert.match(topBar, /compact=\{isCompact\}/);
  assert.match(topBar, /icon=\{action\.icon\}\s+accessibilityLabel=\{action\.label\}/);
  assert.match(topBar, /icon=\{action\.icon\} onPress=\{action\.onPress\}/);
});

void test("the web nav item centers its glyph over its label in a column stack (#627)", () => {
  // The stack is a Col: `center` centers the cross axis (the
  // glyph over the label), `middle` the main axis.
  assert.match(topBar, /<Col center middle gap="xs">/);
  // The glyph and label render inside the stack, not as direct
  // children of the anchor (a raw text child lays out inline and
  // the glyph lands left of the label's center).
  assert.match(
    topBar,
    /<Col center middle gap="xs">\s*\{glyph\}\s*\{showLabel \? \(\s*<Text[\s\S]*?\{item\.label\}[\s\S]*?<\/Col>/,
  );
});

void test("a story demonstrates the 6-item nav at phone width (#564)", () => {
  assert.match(stories, /export const PhoneWidthNav/);
  assert.match(stories, /width=\{390\}/);
});

void test("the phone-width stories cover 430px too and render full-bleed (#564)", () => {
  assert.match(stories, /export const PhoneWidthNav430/);
  assert.match(stories, /width=\{430\}/);
  assert.match(stories, /phoneWidthFrame: true/);
});

void test("a phone-width story demonstrates the collapsed search trigger (#1066)", () => {
  assert.match(stories, /export const PhoneWidthWithSearch/);
});

void test("stories demonstrate the compact widths Stephen reviewed at 869px and 745px (#1066 review round)", () => {
  assert.match(stories, /export const TabletWidthWithSearch/);
  assert.match(stories, /width=\{869\}/);
  assert.match(stories, /export const NarrowWidthWithSearch/);
  assert.match(stories, /width=\{745\}/);
});

void test("the stories' profile item carries an avatar name for its Avatar link (#1066 review round 2)", () => {
  assert.match(stories, /avatarName: "Stephen Sorensen"/);
});

void test("the contextual bar renders the standard header on web at desktop width (#1069)", () => {
  assert.match(topBar, /CONTEXTUAL_HEADER_DESKTOP_BREAKPOINT = 640/);
  assert.match(
    topBar,
    /const showStandard =\s+isWeb &&\s+standard !== undefined &&\s+standard !== null &&\s+!\(barWidth > 0 && barWidth <= CONTEXTUAL_HEADER_DESKTOP_BREAKPOINT\);/,
  );
  assert.match(topBar, /<AppTopBar \{\.\.\.standard\} \/>/);
});

void test("the contextual bar measures its own laid-out width, so native and narrow web keep the slim bar (#1069)", () => {
  // The switch reads the bar's own onLayout width (the #1066
  // precedent), never the window: isWeb false (native) makes
  // showStandard false at any width, and a measured web width
  // at or below the breakpoint does the same.
  assert.match(
    topBar,
    /<Col\s+onLayout=\{\(event\) => \{\s+setBarWidth\(event\.nativeEvent\.layout\.width\);/,
  );
});

void test("AppTopBar reads no voice slots — its brand, nav, and actions are caller-supplied", async () => {
  const { loadRuntime, render } = titledBannerViewsVoice;
  const { h, AppTopBar } = await loadRuntime();
  const html = await render(h(AppTopBar, { brand: { label: "Eciperay" } }), false);
  assert.ok(html.includes("Eciperay"), "the caller brand renders with no provider");
});

void test("the root header renders a tab root's title, toggles, and expanding search as data (#1311)", () => {
  // The native root-surface slot: a tab root has no standard
  // top bar on native, so its header actions live here —
  // title, toggles (callbacks, #248), and the same header
  // search contract as the standard bar, DS-rendered.
  assert.match(topBar, /export type AppTopBarRootHeader = \{/);
  assert.match(topBar, /export type AppTopBarRootHeaderToggle = \{/);
  assert.match(topBar, /search\?: AppTopBarSearch \| null;/);
  assert.match(topBar, /toggles\?: AppTopBarRootHeaderToggle\[\];/);
  assert.match(topBar, /export function RootHeaderBar\(\{ header \}: \{ header: AppTopBarRootHeader \}\)/);
  // Collapsed, the search is the same search-icon trigger as
  // the standard bar's mobile form; tapped, the field takes
  // the row's place, focused on open, and blur collapses it.
  assert.match(topBar, /accessibilityLabel=\{search\.label\}/);
  assert.match(topBar, /setSearchExpanded\(true\)/);
  assert.match(topBar, /onBlur=\{\(\) => \{\s+setSearchExpanded\(false\);/);
  // Toggles render through the ghost Button with the host's
  // selected state as data — the bar never holds toggle state.
  assert.match(topBar, /function RootHeaderToggle/);
  assert.match(topBar, /selected: toggle\.selected/);
});

void test("stories demonstrate the root header's RecipesList composition (#1311)", () => {
  const rootStories = readRepoFile("src/widgets/layout/RootHeaderBar.stories.tsx");
  assert.match(rootStories, /export const Default/);
  assert.match(rootStories, /export const PhoneWidth/);
  assert.match(rootStories, /title: "Recipes"/);
  assert.match(rootStories, /label: "Swipe deck"/);
});
