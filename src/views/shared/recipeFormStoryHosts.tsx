import { useState } from "react";

import { storyImageWide } from "../../storyFixtures.js";
import type {
  RecipeCropNudgeDirection,
  RecipeCropRect,
  RecipeImageCropViewProps,
} from "../eciperay/RecipeImageCropView.js";
import type {
  RecipeIngredientLinkingViewProps,
  RecipeIngredientLinkOption,
} from "../eciperay/RecipeIngredientLinkingView.js";

/**
 * Stateful story hosts for the recipe form's dialog slots
 * (#1056): the crop flow and the linking walk-through need a
 * host's state behind them — the crop rectangle with its
 * nudge math, the walk position with its per-step link sets
 * — and both the views' own stories and RecipeFormPage's
 * stories play that host. The hooks live here so the two
 * story files bind the same host instead of carrying two
 * copies of its math.
 */

const noop = () => {
  /* story intents go nowhere */
};

// The story image's natural size: the crop geometry crosses
// in these pixels, and the host's nudge math steps by 5% of
// the image, clamped to it.
const CROP_IMAGE_WIDTH = 1200;
const CROP_IMAGE_HEIGHT = 800;
const STEP_X = Math.round(CROP_IMAGE_WIDTH * 0.05);
const STEP_Y = Math.round(CROP_IMAGE_HEIGHT * 0.05);

function clampCropRect(rect: RecipeCropRect): RecipeCropRect {
  const width = Math.min(Math.max(rect.width, 40), CROP_IMAGE_WIDTH);
  const height = Math.min(Math.max(rect.height, 40), CROP_IMAGE_HEIGHT);
  return {
    width,
    height,
    x: Math.min(Math.max(rect.x, 0), CROP_IMAGE_WIDTH - width),
    y: Math.min(Math.max(rect.y, 0), CROP_IMAGE_HEIGHT - height),
  };
}

/**
 * The crop host's props for RecipeImageCropView: its crop
 * state and its nudge / grow / shrink math (a 5% step,
 * clamped). The host's drag gestures (its PanResponder
 * handlers) are not bound in stories — the buttons exercise
 * the same intents a drag reports. Stories layer the error /
 * busy fields over the returned props for those states.
 */
function nudgeRect(rect: RecipeCropRect, direction: RecipeCropNudgeDirection): RecipeCropRect {
  return clampCropRect({
    ...rect,
    x: rect.x + (direction === "left" ? -STEP_X : direction === "right" ? STEP_X : 0),
    y: rect.y + (direction === "up" ? -STEP_Y : direction === "down" ? STEP_Y : 0),
  });
}

function resizeRect(rect: RecipeCropRect, sign: 1 | -1): RecipeCropRect {
  return clampCropRect({
    ...rect,
    width: rect.width + sign * STEP_X,
    height: rect.height + sign * STEP_Y,
  });
}

export function useCropStoryProps(): RecipeImageCropViewProps {
  const [cropRect, setCropRect] = useState<RecipeCropRect>({
    x: 240,
    y: 160,
    width: 720,
    height: 480,
  });
  return {
    imageUri: storyImageWide,
    imageWidth: CROP_IMAGE_WIDTH,
    imageHeight: CROP_IMAGE_HEIGHT,
    cropRect,
    onNudge: (direction) => {
      setCropRect((rect) => nudgeRect(rect, direction));
    },
    onGrow: () => {
      setCropRect((rect) => resizeRect(rect, 1));
    },
    onShrink: () => {
      setCropRect((rect) => resizeRect(rect, -1));
    },
    onApply: noop,
    onCancel: noop,
  };
}

/** The walk-through's step bodies, shared by the stateful
 * host and the static last-step / empty-step stories. */
export const linkingStepBodies = [
  "Season the chicken with salt and smoked paprika.",
  "Sear in the olive oil until golden, about 6 minutes.",
  "Stir in the tomato sauce and simmer.",
];

/** The walk-through's ingredient names, in form order; the
 * host's link ids are `ing-<position>`. */
export const linkingIngredientNames = [
  "Chicken thighs",
  "Olive oil",
  "Tomato sauce",
  "Smoked paprika",
];

/**
 * The walk-through host's props for
 * RecipeIngredientLinkingView: its walk position and its
 * per-step link sets, so the checks toggle and the steps
 * advance exactly as they do against the real host.
 */
function toggleStepLink(
  links: Record<number, string[]>,
  stepIndex: number,
  id: string,
): Record<number, string[]> {
  const stepLinks = links[stepIndex] ?? [];
  return {
    ...links,
    [stepIndex]: stepLinks.includes(id)
      ? stepLinks.filter((link) => link !== id)
      : [...stepLinks, id],
  };
}

function linkOptions(checkedIds: string[]): RecipeIngredientLinkOption[] {
  return linkingIngredientNames.map((name, index) => ({
    id: `ing-${index + 1}`,
    name,
    checked: checkedIds.includes(`ing-${index + 1}`),
  }));
}

export function useLinkingWalkthroughProps(): RecipeIngredientLinkingViewProps {
  const [stepIndex, setStepIndex] = useState(0);
  const [links, setLinks] = useState<Record<number, string[]>>({
    0: ["ing-1", "ing-4"],
    1: ["ing-2"],
    2: [],
  });
  return {
    stepIndex,
    stepCount: linkingStepBodies.length,
    stepBody: linkingStepBodies[stepIndex] ?? "",
    ingredients: linkOptions(links[stepIndex] ?? []),
    onToggleIngredient: (id) => {
      setLinks((current) => toggleStepLink(current, stepIndex, id));
    },
    onPreviousStep: () => {
      setStepIndex((index) => Math.max(0, index - 1));
    },
    onNextStep: () => {
      setStepIndex((index) => Math.min(linkingStepBodies.length - 1, index + 1));
    },
    onDone: noop,
  };
}
