import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { storyImageWide } from "../../storyFixtures.js";
import { StoryFrame } from "../shared/storyFrame.js";

import {
  RecipeImageCropView,
  type RecipeCropNudgeDirection,
  type RecipeCropRect,
} from "./RecipeImageCropView.js";

const meta: Meta<typeof RecipeImageCropView> = {
  title: "Views/Eciperay/RecipeImageCropView",
  component: RecipeImageCropView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeImageCropView>;

const noop = () => {
  /* story intents go nowhere */
};

// The story image's natural size: the crop geometry crosses
// in these pixels, and the harness plays the host's part —
// its crop state, its nudge math (a 5% step, clamped to the
// image), and its grow / shrink steps. The host's drag
// gestures (its PanResponder handlers) are not bound here:
// the buttons exercise the same intents a drag reports.
const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 800;
const STEP_X = Math.round(IMAGE_WIDTH * 0.05);
const STEP_Y = Math.round(IMAGE_HEIGHT * 0.05);

function clampRect(rect: RecipeCropRect): RecipeCropRect {
  const width = Math.min(Math.max(rect.width, 40), IMAGE_WIDTH);
  const height = Math.min(Math.max(rect.height, 40), IMAGE_HEIGHT);
  return {
    width,
    height,
    x: Math.min(Math.max(rect.x, 0), IMAGE_WIDTH - width),
    y: Math.min(Math.max(rect.y, 0), IMAGE_HEIGHT - height),
  };
}

function Harness({ error, isBusy = false }: { error?: string | null; isBusy?: boolean }) {
  const [cropRect, setCropRect] = useState<RecipeCropRect>({
    x: 240,
    y: 160,
    width: 720,
    height: 480,
  });
  const nudge = (direction: RecipeCropNudgeDirection) => {
    setCropRect((rect) =>
      clampRect({
        ...rect,
        x: rect.x + (direction === "left" ? -STEP_X : direction === "right" ? STEP_X : 0),
        y: rect.y + (direction === "up" ? -STEP_Y : direction === "down" ? STEP_Y : 0),
      }),
    );
  };
  const resize = (sign: 1 | -1) => {
    setCropRect((rect) =>
      clampRect({ ...rect, width: rect.width + sign * STEP_X, height: rect.height + sign * STEP_Y }),
    );
  };
  return (
    <RecipeImageCropView
      imageUri={storyImageWide}
      imageWidth={IMAGE_WIDTH}
      imageHeight={IMAGE_HEIGHT}
      cropRect={cropRect}
      error={error}
      isBusy={isBusy}
      onNudge={nudge}
      onGrow={() => {
        resize(1);
      }}
      onShrink={() => {
        resize(-1);
      }}
      onApply={noop}
      onCancel={noop}
    />
  );
}

/** The crop dialog: the image in its aspect frame, the crop
 * box over it with its corner handle, and the move / resize
 * buttons under the frame. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <Harness />
    </StoryFrame>
  ),
};

/** A crop failure reported by the host renders as an error
 * alert above the apply row. */
export const WithError: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <Harness error="That crop could not be applied. Try a different area." />
    </StoryFrame>
  ),
};

/** Applying: the apply action reads its busy label and every
 * action disables — dismissal is locked while the crop is in
 * flight. */
export const Applying: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <Harness isBusy />
    </StoryFrame>
  ),
};
