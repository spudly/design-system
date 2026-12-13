import type { Meta, StoryObj } from "@storybook/react";

import { TextSkeleton } from "../feedback/TextSkeleton.js";
import { Col } from "../layout/Col.js";

import { Text } from "./Text.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof SkeletonOverlayFrame> = {
  title: "Widgets/Data Display/SkeletonOverlayFrame",
  component: SkeletonOverlayFrame,
};

export default meta;
type Story = StoryObj<typeof SkeletonOverlayFrame>;

export const Default: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <Col gap="s">
          <TextSkeleton />
          <TextSkeleton />
        </Col>
      }
    >
      <Col gap="s">
        <Text>Weeknight Chili</Text>
        <Text variant="hint">4 servings · 35 min</Text>
      </Col>
    </SkeletonOverlayFrame>
  ),
};

export const Padded: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      p="m"
      overlayPadded
      overlay={
        <Col gap="s">
          <TextSkeleton />
          <TextSkeleton />
        </Col>
      }
    >
      <Col gap="s">
        <Text>Weeknight Chili</Text>
        <Text variant="hint">4 servings · 35 min</Text>
      </Col>
    </SkeletonOverlayFrame>
  ),
};
