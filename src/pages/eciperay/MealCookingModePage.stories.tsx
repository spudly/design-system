import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { mealCookingFixture } from "../shared/fixtures.js";

import { MealCookingModePage } from "./MealCookingModePage.js";

/**
 * Stories for the real MealCookingModePage (#125): the step
 * index is held by the story, as the app screen holds it —
 * prev/next move through the fixture's steps, so the states
 * below pin the first-step (no back button) and last-step
 * (next disabled) bounds. The overlay is absolutely
 * positioned, so the frame gives it a bounded parent. Theme
 * pinned to Warm Harvest.
 */
const meta: Meta<typeof MealCookingModePage> = {
  title: "Pages/Eciperay/MealCookingModePage",
  component: MealCookingModePage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof MealCookingModePage>;

function Cooking({ initialStep }: { initialStep: number }) {
  const [stepIndex, setStepIndex] = useState(initialStep);
  const steps = mealCookingFixture.steps;
  return (
    <MealCookingModePage
      mealTitle={mealCookingFixture.mealTitle}
      steps={steps}
      stepIndex={stepIndex}
      onPrev={() => {
        setStepIndex((current) => Math.max(0, current - 1));
      }}
      onNext={() => {
        setStepIndex((current) => Math.min(steps.length - 1, current + 1));
      }}
      onDone={() => { /* noop */ }}
    />
  );
}

export const Default: Story = {
  render: () => (
    <>
      <Cooking initialStep={1} />
    </>
  ),
};

/**
 * The #729 regression pin, kept under the #752 full-screen
 * frame: with no footer anywhere in the composition, the
 * overlay must still cover the full viewport.
 */
export const NoFooter: Story = {
  render: () => (
    <MealCookingModePage
      mealTitle={mealCookingFixture.mealTitle}
      steps={mealCookingFixture.steps}
      stepIndex={1}
      onPrev={() => { /* noop */ }}
      onNext={() => { /* noop */ }}
      onDone={() => { /* noop */ }}
    />
  ),
};

/**
 * The opt-in per-step ingredients panel (#919, Option A):
 * the active step carries its own panel, rendered between
 * the step label and the body; steps that carry none (the
 * fixture's other steps, and every step in the stories
 * above) render no panel, exactly as before.
 */
const STEP_INGREDIENT_STEPS = [
  {
    stepNumber: 1,
    recipeTitle: "Creamy Tuscan Garlic Chicken",
    body: "Sear the chicken in a hot pan with a little olive oil until deeply golden.",
    ingredients: {
      heading: "For this step",
      lines: ["4 chicken breasts", "1 tbsp olive oil"],
    },
  },
  {
    stepNumber: 2,
    recipeTitle: "Creamy Tuscan Garlic Chicken",
    body: "Add the garlic and sun-dried tomatoes and cook until fragrant.",
  },
];

export const WithStepIngredients: Story = {
  render: () => (
    <>
      <MealCookingModePage
        mealTitle={mealCookingFixture.mealTitle}
        steps={STEP_INGREDIENT_STEPS}
        stepIndex={0}
        onPrev={() => { /* noop */ }}
        onNext={() => { /* noop */ }}
        onDone={() => { /* noop */ }}
      />
    </>
  ),
};

export const FirstStep: Story = {
  render: () => (
    <>
      <Cooking initialStep={0} />
    </>
  ),
};

export const LastStep: Story = {
  render: () => (
    <>
      <Cooking initialStep={mealCookingFixture.steps.length - 1} />
    </>
  ),
};

/**
 * The load-error state (eciperay#338): the cook-plan request
 * failed, so there are no steps to show — the page renders
 * its error alert under the meal's title, with Done as the
 * way out, instead of the host sitting on its loading gate
 * forever. Static captures never press a control, so the
 * state is a story of its own: the alert renders from the
 * first frame.
 */
export const LoadError: Story = {
  render: () => (
    <>
      <MealCookingModePage
        state="error"
        mealTitle={mealCookingFixture.mealTitle}
        onDone={() => { /* noop */ }}
      />
    </>
  ),
};

/**
 * The tall-body case (#332): a long step body in a short frame
 * (430px stands in for a short viewport). StepOverlay's bounded
 * scroll region holds the body and the navigation — the capture
 * shows the region's top with the Done pill pinned at the top
 * right; the dots and PrevNextNav sit below the body inside the
 * region, reachable by scrolling instead of pushed off-screen.
 */
const LONG_BODY_STEPS = [
  {
    stepNumber: 1,
    recipeTitle: "Creamy Tuscan Garlic Chicken",
    body: "Sear the chicken in a hot pan with a little olive oil until deeply golden, about 5 minutes per side, working in batches if the pan is crowded so the pieces brown instead of steam. Set the chicken aside on a warm plate, then add the garlic and sun-dried tomatoes to the same pan and cook until fragrant, about 1 minute. Pour in the cream and scrape up every browned bit from the bottom of the pan, then let the sauce come to a gentle simmer and reduce until it coats the back of a spoon, 4 to 5 minutes. Stir in the spinach a handful at a time, letting each handful wilt before adding the next. Return the chicken and any accumulated juices to the pan, spoon the sauce over the tops, cover, and simmer on low until the chicken is cooked through, another 5 to 7 minutes.",
  },
  {
    stepNumber: 2,
    recipeTitle: "Creamy Tuscan Garlic Chicken",
    body: "Rest for a few minutes off the heat, then serve over pasta.",
  },
];

export const LongBody: Story = {
  parameters: { dsViewport: "shortPhone" },
  render: () => (
    <>
      <MealCookingModePage
        mealTitle={mealCookingFixture.mealTitle}
        steps={LONG_BODY_STEPS}
        stepIndex={0}
        onPrev={() => { /* noop */ }}
        onNext={() => { /* noop */ }}
        onDone={() => { /* noop */ }}
      />
    </>
  ),
};
