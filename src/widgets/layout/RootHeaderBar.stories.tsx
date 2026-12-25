import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import { RootHeaderBar } from "./AppTopBar.js";

/**
 * Stories for RootHeaderBar (#1311) — the native root-surface
 * header slot AppShellPage renders on a tab root: the root's
 * title, its header toggles as data, and its expanding header
 * search. The compositions are Eciperay's RecipesList header —
 * the first adopter: title "Recipes", the discovery deck
 * toggle, and the browse search.
 */
const meta: Meta<typeof RootHeaderBar> = {
  title: "Widgets/Layout & Structure/RootHeaderBar",
  component: RootHeaderBar,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RootHeaderBar>;

const recipesSearch = {
  label: "Search recipes",
  placeholder: "Search recipes",
  value: "",
  onValueChange: () => {
    /* noop */
  },
  onSubmit: () => {
    /* noop */
  },
};

const deckToggle = {
  id: "deck",
  label: "Swipe deck",
  icon: "list" as const,
  onPress: () => {
    /* noop */
  },
};

/**
 * The RecipesList root header (#1311): the root's title at the
 * left, the deck toggle and the collapsed search trigger in
 * the right-hand group on the one 48px axis. Tapping the
 * search trigger replaces the row with the focused field;
 * blurring it collapses back to the trigger.
 */
export const Default: Story = {
  args: {
    header: { title: "Recipes", toggles: [deckToggle], search: recipesSearch },
  },
};

/** A selected toggle renders the pressed treatment — the host's toggle state as data. */
export const SelectedToggle: Story = {
  args: {
    header: {
      title: "Recipes",
      toggles: [{ ...deckToggle, selected: true }],
      search: recipesSearch,
    },
  },
};

/** A root with toggles and no search: title and toggles alone, no search trigger. */
export const TogglesOnly: Story = {
  args: {
    header: { title: "Recipes", toggles: [deckToggle] },
  },
};

/** A root with no toggles and no search: the title alone. */
export const TitleOnly: Story = {
  args: {
    header: { title: "Recipes" },
  },
};

/**
 * Phone width (#1311): the RecipesList header inside a 390px
 * frame — the title, deck toggle, and search trigger stay on
 * ONE row on the 48px axis and the page gains no horizontal
 * scroll.
 */
export const PhoneWidth: Story = {
  parameters: { layout: "fullscreen", phoneWidthFrame: true },
  decorators: [
    (Story) => (
      <View width={390}>
        <Story />
      </View>
    ),
  ],
  args: {
    header: { title: "Recipes", toggles: [deckToggle], search: recipesSearch },
  },
};
