import type { Meta, StoryObj } from "@storybook/react";

import { Row } from "../layout/Row.js";

import { CircleSkeleton } from "./CircleSkeleton.js";

const meta: Meta<typeof CircleSkeleton> = {
  title: "Widgets/Feedback & Loading/CircleSkeleton",
  component: CircleSkeleton,
  argTypes: {
    size: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof CircleSkeleton>;

export const Default: Story = {
  args: { size: 40 },
};

export const Sizes: Story = {
  render: () => (
    <Row gap="m" middle>
      <CircleSkeleton size={24} />
      <CircleSkeleton size={40} />
      <CircleSkeleton size={64} />
    </Row>
  ),
};
