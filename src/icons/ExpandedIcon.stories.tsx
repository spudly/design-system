import type { Meta, StoryObj } from "@storybook/react";

import { ExpandedIcon } from "./ExpandedIcon.js";

const meta: Meta<typeof ExpandedIcon> = {
  title: "Widgets/Icons/ExpandedIcon",
  component: ExpandedIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ExpandedIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
