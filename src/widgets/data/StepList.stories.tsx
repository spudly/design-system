import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { StepList } from "./StepList.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof StepList> = {
  title: "Widgets/Data Display/StepList",
  component: StepList,
};

export default meta;
type Story = StoryObj<typeof StepList>;

const steps = [
  {
    id: "s1",
    label: "Step 1",
    body: "Season the chicken and sear until golden, 6 minutes per side.",
  },
  {
    id: "s2",
    label: "Step 2",
    body: "Add the rice and broth, cover, and simmer 18 minutes.",
  },
  {
    id: "s3",
    label: "Step 3",
    body: "Rest 5 minutes, then fluff and fold in the spinach.",
  },
];

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <StepList steps={steps} />
    </Col>
  ),
};

export const Numerals: Story = {
  // #721: the numeral presentation — a large accent numeral
  // beside each step's body instead of the eyebrow label
  // (RecipeDetailPage's instructions).
  render: () => (
    <Col maxWidth={430} p="l">
      <StepList presentation="numeral" steps={steps} />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <StepList
        steps={steps}
        loading
      />
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the loaded cards' shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      p="l"
      overlay={
        <StepList
                steps={steps}
                  loading
                />
      }
    >
      <StepList
              steps={steps}
            />
    </SkeletonOverlayFrame>
  ),
};
