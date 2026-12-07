import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { RecipeOverviewPanel, type RecipeOverviewPanelProps } from "./RecipeOverviewPanel.js";

const meta: Meta<typeof RecipeOverviewPanel> = {
  title: "Views/Eciperay/RecipeOverviewPanel",
  component: RecipeOverviewPanel,
};

export default meta;
type Story = StoryObj<typeof RecipeOverviewPanel>;

const panelProps: RecipeOverviewPanelProps = {
  title: "Tuscan Garlic Chicken",
  description:
    "A one-pan weeknight chicken in a garlicky cream sauce with sun-dried tomatoes and spinach.",
  statusTone: "success",
  statusLabel: "Perfected",
  servingsLabel: "4",
  prepTimeLabel: "15m",
  cookTimeLabel: "30m",
};

export const Default: Story = {
  render: () => (
    <Col width={640} maxWidth="100%">
      <RecipeOverviewPanel {...panelProps} />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col width={640} maxWidth="100%">
      <RecipeOverviewPanel {...panelProps} loading />
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      width={640}
      maxWidth="100%"
      overlay={
        <RecipeOverviewPanel {...panelProps} loading />
      }
    >
      <RecipeOverviewPanel {...panelProps} />
    </SkeletonOverlayFrame>
  ),
};

export const Minimal: Story = {
  render: () => (
    <Col width={640} maxWidth="100%">
      <RecipeOverviewPanel
        title="Weeknight Tomato Pasta"
        statusTone="neutral"
        statusLabel="Idea"
        servingsLabel="2"
      />
    </Col>
  ),
};
