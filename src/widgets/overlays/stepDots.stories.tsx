import type { Meta, StoryObj } from "@storybook/react";

import { StepDots } from "./stepDots.js";

const meta: Meta<typeof StepDots> = {
  title: "Widgets/Overlays & Disclosure/StepDots",
  component: StepDots,
  argTypes: {
    stepIndex: { control: { type: "number", min: 0, max: 2 } },
  },
};

export default meta;
type Story = StoryObj<typeof StepDots>;

const STEPS = ["Welcome", "Details", "Review"] as const;

export const First: Story = {
  args: { steps: STEPS, stepIndex: 0 },
};

export const Middle: Story = {
  args: { steps: STEPS, stepIndex: 1 },
};

export const Last: Story = {
  args: { steps: STEPS, stepIndex: 2 },
};
