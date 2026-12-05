import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { storyImagePortrait, storyImageWide } from "../../storyFixtures.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";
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
  /* noop */
};

/**
 * A pending selection in the modal: the preview fills the
 * hero frame and the Use / Crop / Discard actions sit in the
 * footer — Use primary, Crop secondary, Discard danger. The
 * chosen action's name reports below the frame.
 */
function PendingSelectionStory() {
  const [chosen, setChosen] = useState("none");
  return (
    <StoryFrame variant="dialog">
      <Col gap="m">
        <RecipePendingImageView
          open
          onOpenChange={noop}
          imagePreviewUri={storyImageWide}
          onUse={() => {
            setChosen("Use photo");
          }}
          onCrop={() => {
            setChosen("Crop photo");
          }}
          onDiscard={() => {
            setChosen("Discard photo");
          }}
        />
        <Text>{`Last chosen: ${chosen}`}</Text>
      </Col>
    </StoryFrame>
  );
}

export const WithSelection: Story = {
  render: () => <PendingSelectionStory />,
};

/** A portrait selection: the hero frame settles to the
 * image's measured ratio, clamped to the hero bounds. */
export const PortraitSelection: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipePendingImageView
        open
        onOpenChange={noop}
        imagePreviewUri={storyImagePortrait}
        onUse={noop}
        onCrop={noop}
        onDiscard={noop}
      />
    </StoryFrame>
  ),
};

/** No selection pending: the dashed empty frame renders in
 * place of the preview, Use and Crop are disabled, and
 * Discard stays available. */
export const NoSelection: Story = {
  render: () => (
    <StoryFrame variant="dialog">
      <RecipePendingImageView
        open
        onOpenChange={noop}
        imagePreviewUri={null}
        onUse={noop}
        onCrop={noop}
        onDiscard={noop}
      />
    </StoryFrame>
  ),
};
