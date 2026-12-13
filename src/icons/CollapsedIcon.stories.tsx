import type { Meta, StoryObj } from "@storybook/react";

import { CollapsedIcon } from "./CollapsedIcon.js";

const meta: Meta<typeof CollapsedIcon> = {
  title: "Widgets/Icons/CollapsedIcon",
  component: CollapsedIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof CollapsedIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
