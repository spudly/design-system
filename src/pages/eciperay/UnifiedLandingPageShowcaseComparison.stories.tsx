import type { Meta, StoryObj } from "@storybook/react";

import { UnifiedLandingPageShowcaseComparison } from "./UnifiedLandingPageShowcaseComparison.js";
import type { UnifiedLandingPageFeatureComparison } from "./UnifiedLandingPageTypes.js";

const meta: Meta<typeof UnifiedLandingPageShowcaseComparison> = {
  title: "Pages/Eciperay/UnifiedLandingPageShowcaseComparison",
  component: UnifiedLandingPageShowcaseComparison,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageShowcaseComparison>;

const comparison: UnifiedLandingPageFeatureComparison = {
  toggleLabel: "Show the tweaked version",
  beforeLabel: "The original",
  beforeText: "Tuscan Chicken — serves 4 · 12 oz penne · 1 cup heavy cream",
  afterLabel: "After your tweak",
  afterText: "Tuscan Chicken (low-carb) — serves 4 · zucchini noodles · ¾ cup cream",
};

export const Default: Story = {
  args: { comparison },
};
