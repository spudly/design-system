import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { storyImagePortrait, storyImageWide } from "../../storyFixtures.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeImageCropView } from "./RecipeImageCropView.js";
import type { RecipeImageCropMoveDirection, RecipeImageCropRect, RecipeImageCropResizeDirection } from "./RecipeImageCropView.js";

const meta: Meta<typeof RecipeImageCropView> = {
  title: "Views/Eciperay/RecipeImageCropView",
  component: RecipeImageCropView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeImageCropView>;

const noop = () => {
  /* noop */
};

const wideCrop: RecipeImageCropRect = { x: 15, y: 15, width: 70, height: 70 };

/** A wide photo in the crop overlay: the frame takes the
 * image's ratio and the crop box sits at the rectangle's
 * percentages, with the resize handle at its corner. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipeImageCropView
        open
        onOpenChange={noop}
        imageUri={storyImageWide}
        imageAspectRatio={16 / 9}
        cropRect={wideCrop}
        cropBoxPanHandlers={{}}
        resizeHandlePanHandlers={{}}
        onConfirm={noop}
        onCancel={noop}
        onMoveCrop={noop}
        onResizeCrop={noop}
      />
    </StoryFrame>
  ),
};

/** A portrait photo: the frame settles to the portrait
 * ratio and the crop box keeps its percentage geometry. */
export const Portrait: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipeImageCropView
        open
        onOpenChange={noop}
        imageUri={storyImagePortrait}
        imageAspectRatio={3 / 4}
        cropRect={{ x: 10, y: 20, width: 80, height: 60 }}
        onConfirm={noop}
        onCancel={noop}
        onMoveCrop={noop}
        onResizeCrop={noop}
      />
    </StoryFrame>
  ),
};

/** A crop failure reported by the host renders as error
 * text below the frame; the crop stays adjustable. */
export const WithCropError: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipeImageCropView
        open
        onOpenChange={noop}
        imageUri={storyImageWide}
        imageAspectRatio={16 / 9}
        cropRect={wideCrop}
        error="That crop is smaller than the minimum photo size. Grow the crop area and try again."
        onConfirm={noop}
        onCancel={noop}
        onMoveCrop={noop}
        onResizeCrop={noop}
      />
    </StoryFrame>
  ),
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The button intents fold back into the rectangle: Move
 * nudges the box by five percent (clamped inside the
 * frame) and Grow / Shrink resize it around its position,
 * and the last intent reports below the frame.
 */
function InteractiveCropStory() {
  const [rect, setRect] = useState<RecipeImageCropRect>(wideCrop);
  const [lastIntent, setLastIntent] = useState("none");
  const onMoveCrop = (direction: RecipeImageCropMoveDirection) => {
    setLastIntent(`move ${direction}`);
    setRect((current) => ({
      ...current,
      x: clamp(current.x + (direction === "left" ? -5 : direction === "right" ? 5 : 0), 0, 100 - current.width),
      y: clamp(current.y + (direction === "up" ? -5 : direction === "down" ? 5 : 0), 0, 100 - current.height),
    }));
  };
  const onResizeCrop = (direction: RecipeImageCropResizeDirection) => {
    setLastIntent(direction);
    setRect((current) => {
      const delta = direction === "grow" ? 5 : -5;
      return {
        ...current,
        width: clamp(current.width + delta, 20, 100 - current.x),
        height: clamp(current.height + delta, 20, 100 - current.y),
      };
    });
  };
  return (
    <StoryFrame variant="dialog">
      <Col gap="m">
        <RecipeImageCropView
          open
          onOpenChange={noop}
          imageUri={storyImageWide}
          imageAspectRatio={16 / 9}
          cropRect={rect}
          onConfirm={() => {
            setLastIntent("confirm");
          }}
          onCancel={() => {
            setLastIntent("cancel");
          }}
          onMoveCrop={onMoveCrop}
          onResizeCrop={onResizeCrop}
        />
        <Text>{`Last intent: ${lastIntent}`}</Text>
      </Col>
    </StoryFrame>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveCropStory />,
};
