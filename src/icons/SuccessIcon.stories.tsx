import type { Meta, StoryObj } from "@storybook/react";

import { SuccessIcon } from "./SuccessIcon.js";

const meta: Meta<typeof SuccessIcon> = {
  title: "Widgets/Icons/SuccessIcon",
  component: SuccessIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SuccessIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
