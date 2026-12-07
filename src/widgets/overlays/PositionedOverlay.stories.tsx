import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { PositionedOverlay } from "./PositionedOverlay.js";

const meta: Meta<typeof PositionedOverlay> = {
  title: "Widgets/Overlays & Disclosure/PositionedOverlay",
  component: PositionedOverlay,
};

export default meta;
type Story = StoryObj<typeof PositionedOverlay>;

export const Default: Story = {
  render: () => (
    <Col width={320} height={180} backgroundColor="$surfaceRaised" borderRadius="$radiusLg">
      <PositionedOverlay
        overlay={
          <Text variant="strong" color="$primary">
            ★★★★★
          </Text>
        }
      >
        <Col height={180} />
      </PositionedOverlay>
    </Col>
  ),
};

export const NoOverlay: Story = {
  render: () => (
    <Col width={320} height={180} backgroundColor="$surfaceRaised" borderRadius="$radiusLg">
      <PositionedOverlay>
        <Col height={180} />
      </PositionedOverlay>
    </Col>
  ),
};
