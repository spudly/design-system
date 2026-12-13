import type { Meta, StoryObj } from "@storybook/react";

import { GripIcon } from "./GripIcon.js";

const meta: Meta<typeof GripIcon> = {
  title: "Widgets/Icons/GripIcon",
  component: GripIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof GripIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
