import type { Meta, StoryObj } from "@storybook/react";

import { WarningIcon } from "./WarningIcon.js";

const meta: Meta<typeof WarningIcon> = {
  title: "Widgets/Icons/WarningIcon",
  component: WarningIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof WarningIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
