import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleIcon } from "./CollapsibleIcon.js";

const meta: Meta<typeof CollapsibleIcon> = {
  title: "Widgets/Icons/CollapsibleIcon",
  component: CollapsibleIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
    isOpen: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof CollapsibleIcon>;

export const Default: Story = {
  args: { isOpen: false, size: 24, color: "#333333" },
};

export const Open: Story = {
  args: { isOpen: true, size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { isOpen: false, size: 48, color: "#333333" },
};
