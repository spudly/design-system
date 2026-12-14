import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StepNavControls } from "./StepNavControls.js";

const meta: Meta<typeof StepNavControls> = {
  title: "Pages/Eciperay/StepNavControls",
  component: StepNavControls,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof StepNavControls>;

/** Stateful harness: the controls are controlled, so the harness holds the step index the cooking pages would hold. */
function Harness({ initialIndex }: { initialIndex: number }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  return (
    <StepNavControls
      count={3}
      activeIndex={activeIndex}
      onPrev={() => {
        setActiveIndex((index) => Math.max(0, index - 1));
      }}
      onNext={() => {
        setActiveIndex((index) => Math.min(2, index + 1));
      }}
    />
  );
}

export const FirstStep: Story = {
  render: () => <Harness initialIndex={0} />,
};

export const MiddleStep: Story = {
  render: () => <Harness initialIndex={1} />,
};

export const LastStep: Story = {
  render: () => <Harness initialIndex={2} />,
};
