/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import { searchHelpFixture } from "../searchHelpFixture.js";

import { AppTopBar } from "./AppTopBar.js";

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
  { id: "profile", label: "Profile", href: "/profile", kind: "profile" as const },
];

/** Brand link, kind nav with Recipes current, and a callback header action. */
export const Default: Story = {
  args: {
    brand: { label: "Eciperay", href: "/", mark: "eciperay" },
    navItems: eciperayNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
    actions: [{ id: "sign-out", label: "Sign out", icon: "signOut" as const, onPress: () => { /* noop */ } }],
  },
};

/** Header search supplied (#542): the labeled SearchField renders between nav and actions. */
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
    actions: [{ id: "sign-out", label: "Sign out", icon: "signOut" as const, onPress: () => { /* noop */ } }],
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
    actions: [{ id: "sign-out", label: "Sign out", icon: "signOut" as const, onPress: () => { /* noop */ } }],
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
  actions: [{ id: "sign-out", label: "Sign out", icon: "signOut" as const, onPress: () => { /* noop */ } }],
};

/**
 * Phone width (#564, #1066): the 6-item signed-in nav inside a
 * 390px frame — the bar stays on ONE row: the brand drops its
 * wordmark (mark only) and the nav renders icon-only, so every
 * link (Profile included) stays fully visible and the page
 * gains no horizontal scroll. The story renders full-bleed
 * (phoneWidthFrame) so the preview's own padding cannot push
 * the fixed frame past the viewport.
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
 * icon-only nav, icon-only Sign out (its label is its
 * accessible name), the search trigger right-aligned with
 * Sign out, and the leftover space split between the brand
 * and the nav.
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
 * and the row stays single.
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
