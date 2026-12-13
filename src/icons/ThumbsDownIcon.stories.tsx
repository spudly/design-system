import type { Meta, StoryObj } from "@storybook/react";

import { ThumbsDownIcon } from "./ThumbsDownIcon.js";

const meta: Meta<typeof ThumbsDownIcon> = {
  title: "Widgets/Icons/ThumbsDownIcon",
  component: ThumbsDownIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ThumbsDownIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
