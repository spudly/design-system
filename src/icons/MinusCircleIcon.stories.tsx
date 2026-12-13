import type { Meta, StoryObj } from "@storybook/react";

import { MinusCircleIcon } from "./MinusCircleIcon.js";

const meta: Meta<typeof MinusCircleIcon> = {
  title: "Widgets/Icons/MinusCircleIcon",
  component: MinusCircleIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof MinusCircleIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
