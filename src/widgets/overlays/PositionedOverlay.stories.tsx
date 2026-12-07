import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Text } from "../data/Text.js";

import { PositionedOverlay } from "./PositionedOverlay.js";

const meta: Meta<typeof PositionedOverlay> = {
  title: "Widgets/Overlays & Disclosure/PositionedOverlay",
  component: PositionedOverlay,
};

export default meta;
type Story = StoryObj<typeof PositionedOverlay>;

export const Default: Story = {
  render: () => (
    <YStack width={320} height={180} backgroundColor="$surfaceRaised" borderRadius="$radiusLg">
      <PositionedOverlay
        overlay={
          <Text variant="strong" color="$primary">
            ★★★★★
          </Text>
        }
      >
        <YStack height={180} />
      </PositionedOverlay>
    </YStack>
  ),
};

export const NoOverlay: Story = {
  render: () => (
    <YStack width={320} height={180} backgroundColor="$surfaceRaised" borderRadius="$radiusLg">
      <PositionedOverlay>
        <YStack height={180} />
      </PositionedOverlay>
    </YStack>
  ),
};
