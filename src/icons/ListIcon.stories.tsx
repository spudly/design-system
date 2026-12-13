import type { Meta, StoryObj } from "@storybook/react";

import { ListIcon } from "./ListIcon.js";

const meta: Meta<typeof ListIcon> = {
  title: "Widgets/Icons/ListIcon",
  component: ListIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ListIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
