import type { Meta, StoryObj } from "@storybook/react";

import { TrashIcon } from "./TrashIcon.js";

const meta: Meta<typeof TrashIcon> = {
  title: "Widgets/Icons/TrashIcon",
  component: TrashIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof TrashIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
