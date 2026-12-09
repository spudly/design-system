import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import {
  RecipeBrowseSwitcherView,
  type RecipeBrowseModeLabels,
  type RecipeBrowseModeValue,
} from "./RecipeBrowseSwitcherView.js";

const meta: Meta<typeof RecipeBrowseSwitcherView> = {
  title: "Views/Eciperay/RecipeBrowseSwitcherView",
  component: RecipeBrowseSwitcherView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeBrowseSwitcherView>;

/**
 * Stories for RecipeBrowseSwitcherView (#1140): the DS-owned
 * browse-mode switcher RecipesPage renders above its own
 * section for eciperay #794 tranche 3. The labels are the
 * host's copy for the four modes, in the fixed mode order;
 * the demo holds the mode in local state the way a host
 * holds it in its own browse state.
 */
const modeLabels: RecipeBrowseModeLabels = {
  all: "All",
  categories: "Categories",
  az: "A–Z",
  ingredient: "By ingredient",
};

function SwitcherDemo({ initialMode = "all" }: { initialMode?: RecipeBrowseModeValue }) {
  const [mode, setMode] = useState<RecipeBrowseModeValue>(initialMode);
  return (
    <StoryFrame variant="banner">
      <RecipeBrowseSwitcherView
        browseMode={mode}
        onBrowseModeChange={setMode}
        labels={modeLabels}
        label="Browse mode"
      />
    </StoryFrame>
  );
}

export const Default: Story = {
  render: () => <SwitcherDemo />,
};

export const IngredientMode: Story = {
  render: () => <SwitcherDemo initialMode="ingredient" />,
};
