import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "./Text.js";
import { LabelRow } from "./LabelRow.js";

const meta: Meta<typeof LabelRow> = {
  title: "Widgets/Data Display/LabelRow",
  component: LabelRow,
  argTypes: {
    label: { control: "text" },
    separation: { control: "select", options: [1, 2] },
    htmlFor: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof LabelRow>;

export const Default: Story = {
  args: { label: "Recipe name", separation: 1 },
};

export const GroupSeparation: Story = {
  args: { label: "Ingredients", separation: 2 },
};

export const WithAction: Story = {
  args: {
    label: "Recipe name",
    separation: 1,
    action: <Text variant="hint">Optional</Text>,
  },
};
