import type { Meta, StoryObj } from "@storybook/react";

import { SharedIcon } from "./SharedIcon.js";

const meta: Meta<typeof SharedIcon> = {
  title: "Widgets/Icons/SharedIcon",
  component: SharedIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SharedIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
