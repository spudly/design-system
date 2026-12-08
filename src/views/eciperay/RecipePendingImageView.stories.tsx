import type { Meta, StoryObj } from "@storybook/react";

import { storyImageWide } from "../../storyFixtures.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipePendingImageView } from "./RecipePendingImageView.js";

const meta: Meta<typeof RecipePendingImageView> = {
  title: "Views/Eciperay/RecipePendingImageView",
  component: RecipePendingImageView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipePendingImageView>;

const noop = () => {
  /* story intents go nowhere */
};

/** The pending-selection dialog as the recipe form shows it
 * after a pick: the preview with Use image, Crop image, and
 * Discard. The crop action renders because the picked
 * asset's dimensions are known. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipePendingImageView imageUri={storyImageWide} onUse={noop} onCrop={noop} onDiscard={noop} />
    </StoryFrame>
  ),
};

/** No crop action: the picked asset's dimensions are not
 * known yet, so the host offers no crop intent and only Use
 * image and Discard render. */
export const WithoutCrop: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipePendingImageView imageUri={storyImageWide} onUse={noop} onDiscard={noop} />
    </StoryFrame>
  ),
};
