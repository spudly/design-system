import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { RecipeOverviewPanel } from "./RecipeOverviewPanel.js";

const meta: Meta<typeof RecipeOverviewPanel> = {
  title: "Views/Eciperay/RecipeOverviewPanel",
  component: RecipeOverviewPanel,
};

export default meta;
type Story = StoryObj<typeof RecipeOverviewPanel>;

export const Default: Story = {
  render: () => (
    <YStack width={640} maxWidth="100%">
      <RecipeOverviewPanel
        title="Tuscan Garlic Chicken"
        description="A one-pan weeknight chicken in a garlicky cream sauce with sun-dried tomatoes and spinach."
        statusTone="success"
        statusLabel="Perfected"
        servingsLabel="4"
        prepTimeLabel="15m"
        cookTimeLabel="30m"
      />
    </YStack>
  ),
};

export const Loading: Story = {
  render: () => (
    <YStack width={640} maxWidth="100%">
      <RecipeOverviewPanel
        title="Tuscan Garlic Chicken"
        description="A one-pan weeknight chicken in a garlicky cream sauce with sun-dried tomatoes and spinach."
        statusTone="success"
        statusLabel="Perfected"
        servingsLabel="4"
        prepTimeLabel="15m"
        cookTimeLabel="30m"
        loading
      />
    </YStack>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <YStack position="relative" width={640} maxWidth="100%">
      <RecipeOverviewPanel
        title="Tuscan Garlic Chicken"
        description="A one-pan weeknight chicken in a garlicky cream sauce with sun-dried tomatoes and spinach."
        statusTone="success"
        statusLabel="Perfected"
        servingsLabel="4"
        prepTimeLabel="15m"
        cookTimeLabel="30m"
      />
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        <RecipeOverviewPanel
          title="Tuscan Garlic Chicken"
          description="A one-pan weeknight chicken in a garlicky cream sauce with sun-dried tomatoes and spinach."
          statusTone="success"
          statusLabel="Perfected"
          servingsLabel="4"
          prepTimeLabel="15m"
          cookTimeLabel="30m"
            loading
        />
      </YStack>
    </YStack>
  ),
};

export const Minimal: Story = {
  render: () => (
    <YStack width={640} maxWidth="100%">
      <RecipeOverviewPanel
        title="Weeknight Tomato Pasta"
        statusTone="neutral"
        statusLabel="Idea"
        servingsLabel="2"
      />
    </YStack>
  ),
};
