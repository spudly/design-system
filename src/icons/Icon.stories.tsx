import type { Meta, StoryObj } from "@storybook/react";

import { Icon, type IconElement } from "./Icon.js";

const meta: Meta<typeof Icon> = {
  title: "Widgets/Icons/Icon",
  component: Icon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof Icon>;

// Sample glyph data for exercising the base renderer directly: the
// official Feather home elements. Callers normally use the per-icon
// components, which supply their own.
const sampleElements: IconElement[] = [
  { kind: "path", d: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
  { kind: "polyline", points: "9 22 9 12 15 12 15 22" },
];

export const Default: Story = {
  args: { elements: sampleElements, size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { elements: sampleElements, size: 48, color: "#333333" },
};
