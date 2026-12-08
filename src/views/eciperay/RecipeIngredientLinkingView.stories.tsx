import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryFrame } from "../../storybook/StoryFrame.js";
import { RecipeIngredientLinkingView } from "./RecipeIngredientLinkingView.js";

const meta = {
  title: "Views/Eciperay/RecipeIngredientLinkingView",
  component: RecipeIngredientLinkingView,
  decorators: [
    (Story) => (
      <StoryFrame variant="dialog">
        <Story />
      </StoryFrame>
    ),
  ],
} satisfies Meta<typeof RecipeIngredientLinkingView>;

export default meta;
type Story = StoryObj<typeof meta>;

const stepBodies = [
  "Season the chicken with salt and smoked paprika.",
  "Sear in the olive oil until golden, about 6 minutes.",
  "Stir in the tomato sauce and simmer.",
];

const ingredientNames = ["Chicken thighs", "Olive oil", "Tomato sauce", "Smoked paprika"];

/**
 * A stateful host for the walk-through: the story plays the
 * host's part — its walk position and its per-step link sets
 * — so the checks toggle and the steps advance.
 */
function Walkthrough() {
  const [stepIndex, setStepIndex] = useState(0);
  const [links, setLinks] = useState<Record<number, string[]>>({
    0: ["ing-1", "ing-4"],
    1: ["ing-2"],
    2: [],
  });
  const checkedIds = links[stepIndex] ?? [];
  return (
    <RecipeIngredientLinkingView
      stepIndex={stepIndex}
      stepCount={stepBodies.length}
      stepBody={stepBodies[stepIndex] ?? ""}
      ingredients={ingredientNames.map((name, index) => ({
        id: `ing-${index + 1}`,
        name,
        checked: checkedIds.includes(`ing-${index + 1}`),
      }))}
      onToggleIngredient={(id) => {
        setLinks((current) => {
          const stepLinks = current[stepIndex] ?? [];
          return {
            ...current,
            [stepIndex]: stepLinks.includes(id)
              ? stepLinks.filter((link) => link !== id)
              : [...stepLinks, id],
          };
        });
      }}
      onPreviousStep={() => {
        setStepIndex((index) => Math.max(0, index - 1));
      }}
      onNextStep={() => {
        setStepIndex((index) => Math.min(stepBodies.length - 1, index + 1));
      }}
      onDone={() => undefined}
    />
  );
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
    stepBody: stepBodies[2],
    ingredients: ingredientNames.map((name, index) => ({
      id: `ing-${index + 1}`,
      name,
      checked: index === 2,
    })),
    onDone: () => undefined,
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
    onDone: () => undefined,
  },
};
