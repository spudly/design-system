import type { Meta, StoryObj } from "@storybook/react";

import { PlusCircleIcon } from "./PlusCircleIcon.js";

const meta: Meta<typeof PlusCircleIcon> = {
  title: "Widgets/Icons/PlusCircleIcon",
  component: PlusCircleIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof PlusCircleIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
