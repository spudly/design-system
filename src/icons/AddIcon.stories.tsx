import type { Meta, StoryObj } from "@storybook/react";

import { AddIcon } from "./AddIcon.js";

const meta: Meta<typeof AddIcon> = {
  title: "Widgets/Icons/AddIcon",
  component: AddIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof AddIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
