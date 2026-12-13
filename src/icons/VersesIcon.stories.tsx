import type { Meta, StoryObj } from "@storybook/react";

import { VersesIcon } from "./VersesIcon.js";

const meta: Meta<typeof VersesIcon> = {
  title: "Widgets/Icons/VersesIcon",
  component: VersesIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof VersesIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
