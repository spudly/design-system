import type { Meta, StoryObj } from "@storybook/react";

import { DiscoveryDeckToggle } from "./DiscoveryDeckToggle.js";

/**
 * Stories for DiscoveryDeckToggle (#1312): the deck's entry
 * affordance in the Recipes list header — a labeled button
 * whose press opens the deck. The story passes the host's
 * English label and an inert handler, so the toggle renders
 * with no navigation work.
 */
const meta: Meta<typeof DiscoveryDeckToggle> = {
  title: "Pages/Eciperay/DiscoveryDeckToggle",
  component: DiscoveryDeckToggle,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof DiscoveryDeckToggle>;

export const Default: Story = {
  args: {
    label: "Swipe deck",
    onOpen: () => {
      // Inert: the story has no deck to open.
    },
  },
};
