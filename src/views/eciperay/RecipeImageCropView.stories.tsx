import type { Meta, StoryObj } from "@storybook/react";

import { useCropStoryProps } from "../shared/recipeFormStoryHosts.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeImageCropView } from "./RecipeImageCropView.js";

const meta: Meta<typeof RecipeImageCropView> = {
  title: "Views/Eciperay/RecipeImageCropView",
  component: RecipeImageCropView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeImageCropView>;

// The shared crop host (recipeFormStoryHosts) plays the
// host's part: its crop state and its nudge math.
function Harness({ error, isBusy = false }: { error?: string | null; isBusy?: boolean }) {
  const cropProps = useCropStoryProps();
  return <RecipeImageCropView {...cropProps} {...(error ? { error } : {})} isBusy={isBusy} />;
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
