import type { Meta, StoryObj } from "@storybook/react";

import { CloseIcon } from "./CloseIcon.js";

const meta: Meta<typeof CloseIcon> = {
  title: "Widgets/Icons/CloseIcon",
  component: CloseIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof CloseIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
