/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import { searchHelpFixture } from "../searchHelpFixture.js";

import { AppTopBar, RootHeaderBar } from "./AppTopBar.js";

/**
 * Stories for AppTopBar (#437) — the shared top-bar view both
 * frame pages render (AppShellPage's routed shell and
 * TabbedShellPage's title header). The nav set is Eciperay's
 * real shell nav; theme pinned to Warm Harvest, its brand.
 * The frame pages' own stories carry the full-shell cases;
 * these pin the bar's own compositions.
 */
const meta: Meta<typeof AppTopBar> = {
  title: "Widgets/Layout & Structure/AppTopBar",
  component: AppTopBar,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AppTopBar>;

const eciperayNav = [
  { id: "home", label: "Home", href: "/", kind: "home" as const },
  { id: "recipes", label: "Recipes", href: "/recipes", kind: "recipes" as const },
  { id: "meals", label: "Meals", href: "/meals", kind: "meals" as const },
  { id: "shared", label: "Shared with me", href: "/shared", kind: "shared" as const },
  { id: "add", label: "Add", href: "/add", kind: "add" as const },
  { id: "tags", label: "Tags", href: "/tags", kind: "tags" as const },
  { id: "admin", label: "Admin", href: "/admin", kind: "admin" as const },
  { id: "profile", label: "Profile", href: "/profile", kind: "profile" as const, avatarName: "Stephen Sorensen" },
];

/**
 * Brand link, kind nav with Recipes current, the nav centered
 * between the brand and the right-hand group, and Profile as
 * an Avatar link at the bar's right (#1066 review round 2 —
 * no sign-out in the header; it lives on the profile page).
 */
export const Default: Story = {
  args: {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: eciperayNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
  },
};

/** Header search supplied (#542): the labeled SearchField renders in the right-hand group, after the centered nav. */
export const WithSearch: Story = {
  args: {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: eciperayNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
    search: {
      label: "Search recipes",
      placeholder: "Search recipes",
      value: "soup",
      onValueChange: () => { /* noop */ },
      onSubmit: () => { /* noop */ },
    },
  },
};

/** Header search with syntax help (#973): the field carries the
 * in-field help trigger opening the SearchHelpPopover — the one
 * search field's help lives where the user types. */
export const WithSearchHelp: Story = {
  args: {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: eciperayNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
    search: {
      label: "Search recipes",
      placeholder: "Search recipes…",
      value: "",
      onValueChange: () => { /* noop */ },
      onSubmit: () => { /* noop */ },
      searchHelp: searchHelpFixture,
    },
  },
};

/** The TabbedShellPage header case: a brand with no href, no nav, no actions. */
export const BrandOnly: Story = {
  args: {
    brand: { label: "Memorize" },
  },
};

/**
 * A brand with no graphic mark as a link (#726): Memorize names
 * no mark, so its BrandLink renders the wordmark alone — no
 * placeholder, no empty slot. (The Default story above is the
 * marked case: Eciperay's DS-owned mark before its wordmark.)
 */
export const WordmarkOnlyBrand: Story = {
  args: {
    brand: { label: "Memorize", href: "/" },
  },
};

/** Label-only nav (no item kinds) with link-form header actions. */
export const LabelOnlyNav: Story = {
  args: {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: eciperayNav.map(({ kind: _kind, ...item }) => item),
    navLabel: "Eciperay sections",
    activeItemId: "home",
    actions: [
      { id: "sign-in", label: "Sign in", href: "/sign-in" },
      { id: "create-account", label: "Create account", href: "/sign-up" },
    ],
  },
};

// The phone nav is the full nav without the Shared item.
const phoneNav = eciperayNav.filter((item) => item.id !== "shared");

const phoneWidthArgs = {
  brand: { label: "Eciperay", href: "/", mark: "eciperay" as const },
  navItems: phoneNav,
  navLabel: "Eciperay sections",
  activeItemId: "recipes",
};

/**
 * Phone width (#564, #1066): the 6-item signed-in nav inside a
 * 390px frame — the bar stays on ONE row: the brand drops its
 * wordmark (mark only), the nav renders icon-only and centered
 * between the brand and the right-hand group, and Profile
 * renders as the Avatar link at the bar's right, so every
 * link stays fully visible and the page gains no horizontal
 * scroll. The story renders full-bleed (phoneWidthFrame) so
 * the preview's own padding cannot push the fixed frame past
 * the viewport.
 */
export const PhoneWidthNav: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={390}>
        <Story />
      </View>
    ),
  ],
  args: phoneWidthArgs,
};

/** Phone width, larger handset (#564): the same 6-item nav inside a 430px frame. */
export const PhoneWidthNav430: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={430}>
        <Story />
      </View>
    ),
  ],
  args: phoneWidthArgs,
};

/** The collapsing-search story args (#1066): the phone nav plus the header search. */
const collapsingSearchArgs = {
  ...phoneWidthArgs,
  search: {
    label: "Search recipes",
    placeholder: "Search recipes",
    value: "",
    onValueChange: () => { /* noop */ },
    onSubmit: () => { /* noop */ },
  },
};

/**
 * Phone width with header search (#1066): the same single
 * icon-only row, with the search collapsed to its search-icon
 * trigger beside the nav. Tapping the trigger expands the
 * field across the whole bar; blurring it collapses it back.
 */
export const PhoneWidthWithSearch: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={390}>
        <Story />
      </View>
    ),
  ],
  args: collapsingSearchArgs,
};

/**
 * Tablet width with header search (#1066 review round): the
 * 869px width from Stephen's review — above the compact
 * breakpoint the two-word nav labels wrapped mid-item; inside
 * this 869px frame the bar is in its COMPACT form instead:
 * icon-only nav centered between the brand and the search /
 * profile group, and the Profile Avatar at the bar's right
 * (review round 2: no sign-out in the header).
 */
export const TabletWidthWithSearch: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={869}>
        <Story />
      </View>
    ),
  ],
  args: { ...collapsingSearchArgs, navItems: eciperayNav },
};

/**
 * Narrow tablet width with header search (#1066 review
 * round): the 745px width from Stephen's review, where the
 * labeled Sign out overlapped the nav items. Same compact
 * form as the 869px story, in a 745px frame: nothing overlaps
 * (sign-out is gone from the header) and the row stays single.
 */
export const NarrowWidthWithSearch: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={745}>
        <Story />
      </View>
    ),
  ],
  args: { ...collapsingSearchArgs, navItems: eciperayNav },
};

/**
 * The RecipesList root-header compositions (#1311): RootHeaderBar
 * is AppTopBar's sibling bar in the same module, so its stories
 * live here — the root's title, the discovery deck toggle, and
 * the expanding browse search, as Eciperay's RecipesList header
 * passes them.
 */
type RootHeaderStory = StoryObj<typeof RootHeaderBar>;

const rootHeaderSearch = {
  label: "Search recipes",
  placeholder: "Search recipes",
  value: "",
  onValueChange: () => { /* noop */ },
  onSubmit: () => { /* noop */ },
};

const deckToggle = {
  id: "deck",
  label: "Swipe deck",
  icon: "list" as const,
  onPress: () => { /* noop */ },
};

/** The RecipesList root header (#1311): title at the left, the deck toggle and the collapsed search trigger in the right-hand group on the one 48px axis; tapping the trigger replaces the row with the focused field, and blurring it collapses back. */
export const RootHeaderDefault: RootHeaderStory = {
  render: (args) => <RootHeaderBar {...args} />,
  args: {
    header: { title: "Recipes", toggles: [deckToggle], search: rootHeaderSearch },
  },
};

/** A selected toggle renders the pressed treatment — the host's toggle state as data. */
export const RootHeaderSelectedToggle: RootHeaderStory = {
  render: (args) => <RootHeaderBar {...args} />,
  args: {
    header: {
      title: "Recipes",
      toggles: [{ ...deckToggle, selected: true }],
      search: rootHeaderSearch,
    },
  },
};

/** A root with toggles and no search: title and toggles alone, no search trigger. */
export const RootHeaderTogglesOnly: RootHeaderStory = {
  render: (args) => <RootHeaderBar {...args} />,
  args: {
    header: { title: "Recipes", toggles: [deckToggle] },
  },
};

/** A root with no toggles and no search: the title alone. */
export const RootHeaderTitleOnly: RootHeaderStory = {
  render: (args) => <RootHeaderBar {...args} />,
  args: {
    header: { title: "Recipes" },
  },
};

/** Phone width (#1311): the RecipesList header inside a 390px frame — title, deck toggle, and search trigger stay on ONE row and the page gains no horizontal scroll. */
export const RootHeaderPhoneWidth: RootHeaderStory = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={390}>
        <Story />
      </View>
    ),
  ],
  render: (args) => <RootHeaderBar {...args} />,
  args: {
    header: { title: "Recipes", toggles: [deckToggle], search: rootHeaderSearch },
  },
};
