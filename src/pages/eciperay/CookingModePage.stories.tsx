/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { CookingModePage } from "./CookingModePage.js";
import { useStepNavigation } from "./mealFormStory.js";

const meta: Meta<typeof CookingModePage> = {
  title: "Pages/Eciperay/CookingModePage",
  component: CookingModePage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof CookingModePage>;

const steps = [
  { stepNumber: 1, body: "Heat the oil in a large skillet over medium heat." },
  { stepNumber: 2, body: "Add the chicken and cook until browned on all sides, about 8 minutes." },
  { stepNumber: 3, body: "Stir in the sauce and simmer until thickened." },
];

const noop = () => {
  /* noop */
};

/** Shared story props (#979 tranche 2): the skillet-chicken recipe and its nav handlers. */
const cookingBase = {
  recipeTitle: "Skillet Chicken",
  onPrev: noop,
  onNext: noop,
  onDone: noop,
};

const ingredientsPanel = {
  heading: "Ingredients · 4 servings (scaled ×2)",
  lines: ["2 lb chicken thighs", "2 tbsp olive oil", "1 cup tomato sauce", "1 tsp smoked paprika"],
};

export const WithIngredientsPanel: Story = {
  render: () => (
    <>
      <CookingModePage
        {...cookingBase}
        steps={steps}
        stepIndex={1}
        ingredients={{
          heading: "Ingredients · 4 servings (scaled ×2)",
          lines: [
            "2 lb chicken thighs",
            "2 tbsp olive oil",
            "1 cup tomato sauce",
            "1 tsp smoked paprika",
          ],
        }}
      />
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
    <>
      <CookingModePage
        {...cookingBase}
        steps={steps}
        stepIndex={1}
        ingredients={ingredientsPanel}
      />
    </>
  ),
};

export const Loading: Story = {
  render: () => (
    <>
      <CookingModePage {...cookingBase} steps={[]} stepIndex={0} loading />
    </>
  ),
};

export const FirstStep: Story = {
  render: () => (
    <>
      <CookingModePage {...cookingBase} steps={steps} stepIndex={0} />
    </>
  ),
};

/**
 * The cook-log form open (#871): the host passes `cookLogForm`
 * data (from its Done handling), and the page replaces the
 * step view with the dark RatingForm — a valid step sits
 * underneath, so the capture proves the form replaces it.
 */
export const CookLogFormOpen: Story = {
  render: () => (
    <>
      <CookingModePage
        {...cookingBase}
        steps={steps}
        stepIndex={1}
        cookLogForm={{ onSubmit: noop, onSkip: noop, isPending: false }}
      />
    </>
  ),
};

/**
 * Per-step ingredients (#919): each step carries its own
 * panel and no page-level panel is passed, so the panel
 * changes as the step index moves — step 1 carries the
 * host's "mise en place" group, step 2 only its own
 * ingredients. The story holds the index, as the host
 * screen does, so prev/next swap the panel with the step.
 */
const perStepIngredients = [
  {
    stepNumber: 1,
    body: "Heat the oil in a large skillet over medium heat.",
    ingredients: {
      heading: "Mise en place",
      lines: ["2 tbsp olive oil", "1 tsp smoked paprika"],
    },
  },
  {
    stepNumber: 2,
    body: "Add the chicken and cook until browned on all sides, about 8 minutes.",
    ingredients: {
      heading: "For this step",
      lines: ["2 lb chicken thighs"],
    },
  },
  {
    stepNumber: 3,
    body: "Stir in the sauce and simmer until thickened.",
    ingredients: null,
  },
];

function PerStepCooking() {
  const [stepIndex, setStepIndex] = useState(1);
  return (
    <CookingModePage
      recipeTitle="Skillet Chicken"
      steps={perStepIngredients}
      stepIndex={stepIndex}
      onPrev={() => {
        setStepIndex((current) => Math.max(0, current - 1));
      }}
      onNext={() => {
        setStepIndex((current) => Math.min(perStepIngredients.length - 1, current + 1));
      }}
      onDone={() => {
        /* noop */
      }}
    />
  );
}

export const PerStepIngredients: Story = {
  render: () => (
    <>
      <PerStepCooking />
    </>
  ),
};

/**
 * The explicit-null case (#919): the active step carries
 * `ingredients: null`, so no panel renders for it even
 * though the other steps carry panels of their own.
 */
export const StepPanelHidden: Story = {
  render: () => (
    <>
      <CookingModePage
        recipeTitle="Skillet Chicken"
        steps={perStepIngredients}
        stepIndex={2}
        onPrev={() => {
          /* noop */
        }}
        onNext={() => {
          /* noop */
        }}
        onDone={() => {
          /* noop */
        }}
      />
    </>
  ),
};

/**
 * Swipe navigation (#982): the host passes its responder
 * handlers and the page's own SwipeShellView fills the
 * full-screen frame and forwards them — no host swipe shell
 * wraps the page. The story holds the step index and the
 * gesture's start position the way the host screen does:
 * the grant records the start, the release settles next /
 * prev past a 50px threshold, and prev / next move the
 * same index the buttons move.
 */
function SwipeCooking() {
  const { stepIndex, setStepIndex, onPrev, onNext } = useStepNavigation(steps.length);
  const [startX, setStartX] = useState(0);
  return (
    <CookingModePage
      recipeTitle="Skillet Chicken"
      steps={steps}
      stepIndex={stepIndex}
      onResponderGrant={(event) => {
        setStartX(event.nativeEvent.pageX);
      }}
      onResponderRelease={(event) => {
        const delta = startX - event.nativeEvent.pageX;
        if (delta > 50) {
          setStepIndex((current) => Math.min(steps.length - 1, current + 1));
        }
        if (delta < -50) {
          setStepIndex((current) => Math.max(0, current - 1));
        }
      }}
      onPrev={onPrev}
      onNext={onNext}
      onDone={() => {
        /* noop */
      }}
    />
  );
}

export const SwipeNavigation: Story = {
  render: () => (
    <>
      <SwipeCooking />
    </>
  ),
};

export const LastStep: Story = {
  render: () => (
    <>
      <CookingModePage
        recipeTitle="Skillet Chicken"
        steps={steps}
        stepIndex={2}
        onPrev={() => {
          /* noop */
        }}
        onNext={() => {
          /* noop */
        }}
        onDone={() => {
          /* noop */
        }}
      />
    </>
  ),
};

/**
 * Sectioned steps (#1081): heading rows sit between step runs
 * in the raw list — they are never a stoppable step (the story
 * starts on the second STEP row — the simmer step), step
 * progress counts steps only ("Step 2 of 3"), the current
 * section's heading ("For the sauce") banners every step of
 * the section, and the step's title ("Simmer the sauce")
 * renders above its body.
 */
export const SectionedSteps: Story = {
  render: () => (
    <>
      <CookingModePage
        {...cookingBase}
        steps={[
          { stepNumber: 1, kind: "heading", body: "For the crust" },
          {
            stepNumber: 2,
            title: "Mix the dough",
            body: "Whisk the flour and salt, then cut in the butter.",
          },
          { stepNumber: 3, kind: "heading", body: "For the sauce" },
          {
            stepNumber: 4,
            title: "Simmer the sauce",
            body: "Stir in the sauce and simmer until thickened.",
          },
          { stepNumber: 5, title: "Serve", body: "Serve warm." },
        ]}
        stepIndex={1}
      />
    </>
  ),
};
