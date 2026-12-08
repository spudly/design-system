import type { Meta, StoryObj } from "@storybook/react";

import {
  linkingIngredientNames,
  linkingStepBodies,
  useLinkingWalkthroughProps,
} from "../shared/recipeFormStoryHosts.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeIngredientLinkingView } from "./RecipeIngredientLinkingView.js";

const meta: Meta<typeof RecipeIngredientLinkingView> = {
  title: "Views/Eciperay/RecipeIngredientLinkingView",
  component: RecipeIngredientLinkingView,
  globals: { theme: "light_warmHarvest" },
  decorators: [
    (Story) => (
      <StoryFrame variant="dialog">
        <Story />
      </StoryFrame>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof RecipeIngredientLinkingView>;

const noop = () => {
  /* story intents go nowhere */
};

const stepBodies = linkingStepBodies;

const ingredientNames = linkingIngredientNames;

/**
 * A stateful host for the walk-through: the shared host
 * (recipeFormStoryHosts) plays the host's part — its walk
 * position and its per-step link sets — so the checks toggle
 * and the steps advance.
 */
function Walkthrough() {
  const walkthroughProps = useLinkingWalkthroughProps();
  return <RecipeIngredientLinkingView {...walkthroughProps} />;
}

/** The walk-through on the first step: previous disabled,
 * next primary, two ingredients already checked. */
export const Default: Story = {
  render: () => <Walkthrough />,
};

/** The last step: no next action, and Done carries the
 * primary treatment. */
export const LastStep: Story = {
  args: {
    stepIndex: 2,
    stepCount: 3,
    stepBody: stepBodies[2] ?? "",
    ingredients: ingredientNames.map((name, index) => ({
      id: `ing-${index + 1}`,
      name,
      checked: index === 2,
    })),
    onDone: noop,
  },
};

/** A step with no text yet: the voice's no-text wording
 * stands in for the body. */
export const EmptyStep: Story = {
  args: {
    stepIndex: 0,
    stepCount: 2,
    stepBody: "",
    ingredients: ingredientNames.map((name, index) => ({
      id: `ing-${index + 1}`,
      name,
      checked: false,
    })),
    onDone: noop,
  },
};
