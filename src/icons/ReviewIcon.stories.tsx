import type { Meta, StoryObj } from "@storybook/react";

import { ReviewIcon } from "./ReviewIcon.js";

const meta: Meta<typeof ReviewIcon> = {
  title: "Widgets/Icons/ReviewIcon",
  component: ReviewIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ReviewIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
