import { useState } from "react";
import type { ComponentType, ReactNode } from "react";
import type { StoryObj } from "@storybook/react";

/**
 * Shared story scaffolding for the meal form pages (#979
 * final tranche): the servings-per-recipe state both form
 * stories hold, and the one-render story builder both
 * catalogs use for every story.
 */
export function useServingsByRecipe(
  initialServingsByRecipeId: Record<string, number>,
  initialServingsToEatByRecipeId: Record<string, number>,
): {
  servingsByRecipeId: Record<string, number>;
  servingsToEatByRecipeId: Record<string, number>;
  onServingsChange: (recipeId: string, servings: number) => void;
  onServingsToEatChange: (recipeId: string, servings: number) => void;
} {
  const [servingsByRecipeId, setServingsByRecipeId] = useState(initialServingsByRecipeId);
  const [servingsToEatByRecipeId, setServingsToEatByRecipeId] = useState(
    initialServingsToEatByRecipeId,
  );
  return {
    servingsByRecipeId,
    servingsToEatByRecipeId,
    onServingsChange: (recipeId, servings) => {
      setServingsByRecipeId((current) => ({ ...current, [recipeId]: servings }));
    },
    onServingsToEatChange: (recipeId, servings) => {
      setServingsToEatByRecipeId((current) => ({ ...current, [recipeId]: servings }));
    },
  };
}

/** One story from form props: the Form render with the given props. */
export function formStoryOf<P extends Record<string, unknown>>(
  Form: ComponentType<P>,
  props: Partial<P> = {},
): StoryObj<ComponentType<P>> {
  return {
    render: (): ReactNode => (
      <>
        <Form {...(props as P)} />
      </>
    ),
  };
}

/** Step navigation for the cooking-mode stories (#979 final tranche): the index state with clamped prev/next handlers. */
export function useStepNavigation(
  stepCount: number,
  initialStep = 0,
): {
  stepIndex: number;
  setStepIndex: (update: (current: number) => number) => void;
  onPrev: () => void;
  onNext: () => void;
} {
  const [stepIndex, setStepIndex] = useState(initialStep);
  return {
    stepIndex,
    setStepIndex: (update) => {
      setStepIndex(update);
    },
    onPrev: () => {
      setStepIndex((current) => Math.max(0, current - 1));
    },
    onNext: () => {
      setStepIndex((current) => Math.min(stepCount - 1, current + 1));
    },
  };
}
