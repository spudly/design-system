import type { Meta, StoryObj } from "@storybook/react";

import { ErrorIcon } from "./ErrorIcon.js";

const meta: Meta<typeof ErrorIcon> = {
  title: "Widgets/Icons/ErrorIcon",
  component: ErrorIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ErrorIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
