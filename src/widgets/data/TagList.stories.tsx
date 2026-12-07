import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { TagList } from "./TagList.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof TagList> = {
  title: "Widgets/Data Display/TagList",
  component: TagList,
};

export default meta;
type Story = StoryObj<typeof TagList>;

const TAGS = [
  { id: "t1", name: "Weeknight", color: "red" },
  { id: "t2", name: "Gluten-free", color: "green" },
  { id: "t3", name: "Kid favorite", color: "amber" },
  { id: "t4", name: "Freezer friendly", color: "blue" },
] as const;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430}>
      <TagList tags={[...TAGS]} />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430}>
      <TagList tags={[...TAGS]} loading />
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <TagList tags={[...TAGS]} loading />
      }
    >
      <TagList tags={[...TAGS]} />
    </SkeletonOverlayFrame>
  ),
};
