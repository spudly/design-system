import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";


import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { DiscoveryCard } from "./DiscoveryCard.js";

/**
 * Stories for DiscoveryCard (#168, redesigned #1205): the public
 * catalog's photo-forward masonry tile — photo on top at full
 * width (a placeholder block here; stories never load external
 * images), the title below it, and no author / nutrition line.
 * On web the card is a true anchor (`href` below); the permalink
 * shape mirrors the app's `/recipe/{id}/{slug}`. The decorator's
 * narrow column mirrors a masonry column's width.
 */
const meta: Meta<typeof DiscoveryCard> = {
  title: "Widgets/Content/DiscoveryCard",
  component: DiscoveryCard,
  decorators: [
    (Story) => (
      <View maxWidth={320}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DiscoveryCard>;

export const Default: Story = {
  args: {
    title: "Creamy Tuscan Garlic Chicken",
    href: "/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken",
  },
};

export const LongTitle: Story = {
  args: {
    title: "Slow-Braised Short Ribs with Creamy Parmesan Polenta and Gremolata",
    href: "/recipe/short-ribs/slow-braised-short-ribs",
  },
};

// Per-card toggle actions (#1205): individual icon buttons with
// no border/background of their own, on a shared translucent
// chip (#1257) so the glyphs stay legible over any photo,
// overlaid in the photo's bottom-right corner. The host
// supplies each action's icon name, label (its accessible
// name), and toggle state as data — the first action below is
// pressed, the others are not.
export const WithActions: Story = {
  args: {
    title: "Creamy Tuscan Garlic Chicken",
    href: "/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken",
    actions: [
      { id: "save", label: "Save this recipe", icon: "bookmark", pressed: true, onSelect: () => { /* noop */ } },
      { id: "hide", label: "Not interested in this recipe", icon: "thumbsDown", pressed: false, onSelect: () => { /* noop */ } },
      { id: "show-less", label: "Show less like this", icon: "trash", pressed: false, onSelect: () => { /* noop */ } },
    ],
  },
};

export const Loading: Story = {
  args: {
    title: "Creamy Tuscan Garlic Chicken",
    href: "/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken",
    loading: true,
  },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      overlay={
        <DiscoveryCard
                  title="Creamy Tuscan Garlic Chicken"
                  href="/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken"
                  loading
                />
      }
    >
      <DiscoveryCard
              title="Creamy Tuscan Garlic Chicken"
              href="/recipe/tuscan-chicken/creamy-tuscan-garlic-chicken"
            />
    </SkeletonOverlayFrame>
  ),
};
