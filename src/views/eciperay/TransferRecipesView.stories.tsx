import type { Meta, StoryObj } from "@storybook/react";

import { exportPickerFixture } from "../../pages/shared/fixtures/exportPickerFixture.js";
import { StoryFrame } from "../shared/storyFrame.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { TransferRecipesView } from "./TransferRecipesView.js";

const meta: Meta<typeof TransferRecipesView> = {
  title: "Views/Eciperay/TransferRecipesView",
  component: TransferRecipesView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof TransferRecipesView>;


export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <TransferRecipesView
        exportPicker={exportPickerFixture}
        onImportPress={() => { /* noop */ }}
        importSummary="Imported 3 recipes."
      />
    </StoryFrame>
  ),
};

export const Loading: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <TransferRecipesView exportPicker={exportPickerFixture} onImportPress={() => { /* noop */ }} loading />
    </StoryFrame>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SkeletonOverlayFrame
        overlay={
          <TransferRecipesView
                      exportPicker={exportPickerFixture}
                      onImportPress={() => { /* noop */ }}
                      loading
                    />
        }
      >
        <TransferRecipesView
                  exportPicker={exportPickerFixture}
                  onImportPress={() => { /* noop */ }}
                  importSummary="Imported 3 recipes."
                />
      </SkeletonOverlayFrame>
    </StoryFrame>
  ),
};
