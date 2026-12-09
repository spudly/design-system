import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import { HiddenRecipesView, type HiddenRecipeEntry } from "./HiddenRecipesView.js";

const meta: Meta<typeof HiddenRecipesView> = {
  title: "Views/Eciperay/HiddenRecipesView",
  component: HiddenRecipesView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof HiddenRecipesView>;

const entries: HiddenRecipeEntry[] = [
  { recipeId: "recipe-1", title: "Spicy Tuna Casserole" },
  { recipeId: "recipe-2", title: "Liver and Onions" },
];

const actions = {
  onUnhide: () => { /* noop */ },
};

export const WithEntries: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HiddenRecipesView entries={entries} {...actions} />
    </StoryFrame>
  ),
};

export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HiddenRecipesView entries={[]} {...actions} />
    </StoryFrame>
  ),
};

export const LoadingList: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HiddenRecipesView entries={[]} loading {...actions} />
    </StoryFrame>
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HiddenRecipesView entries={[]} loadFailed {...actions} />
    </StoryFrame>
  ),
};
