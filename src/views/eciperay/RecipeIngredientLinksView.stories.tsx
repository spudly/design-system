import type { Meta, StoryObj } from "@storybook/react-vite";

import { StoryFrame } from "../shared/storyFrame.js";

import {
  RecipeIngredientLinksView,
  type RecipeIngredientLinkStep,
} from "./RecipeIngredientLinksView.js";

const meta = {
  title: "Views/Eciperay/RecipeIngredientLinksView",
  component: RecipeIngredientLinksView,
  decorators: [
    (Story) => (
      <StoryFrame variant="panel">
        <Story />
      </StoryFrame>
    ),
  ],
} satisfies Meta<typeof RecipeIngredientLinksView>;

export default meta;
type Story = StoryObj<typeof meta>;

const steps: RecipeIngredientLinkStep[] = [
  { key: "step-1", linkedIngredientNames: ["Chicken thighs", "Olive oil"] },
  { key: "step-2", linkedIngredientNames: [] },
  { key: "step-3", linkedIngredientNames: ["Smoked paprika"] },
];

const noop = () => {
  /* story intents go nowhere */
};

/** Every step linked, nothing unreferenced: summaries, the
 * link action, and the suggest action. */
export const Default: Story = {
  args: {
    steps,
    canLink: true,
    onLinkIngredients: noop,
    onSuggestLinks: noop,
  },
};

/** An ingredient no step references: the warning names it. */
export const Unreferenced: Story = {
  args: {
    steps,
    unreferencedIngredientNames: ["Tomato sauce"],
    canLink: true,
    onLinkIngredients: noop,
    onSuggestLinks: noop,
  },
};

/** A failed suggestion: the host's error renders above the
 * actions, and the suggest action reads busy. */
export const SuggestFailed: Story = {
  args: {
    steps,
    error: "Link suggestions are unavailable right now.",
    canLink: true,
    onLinkIngredients: noop,
    onSuggestLinks: noop,
    isSuggestingLinks: true,
  },
};

/** Nothing to link yet: the link action is disabled. */
export const NotLinkable: Story = {
  args: {
    steps: [{ key: "step-1", linkedIngredientNames: [] }],
    canLink: false,
    onLinkIngredients: noop,
  },
};
