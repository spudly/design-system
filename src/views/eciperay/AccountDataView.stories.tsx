import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { AccountDataView } from "./AccountDataView.js";

const meta: Meta<typeof AccountDataView> = {
  title: "Views/Eciperay/AccountDataView",
  component: AccountDataView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AccountDataView>;

export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <AccountDataView onExportData={() => { /* noop */ }} onDeleteAccount={() => { /* noop */ }} />
    </StoryFrame>
  ),
};

export const WithError: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <AccountDataView
        onExportData={() => { /* noop */ }}
        onDeleteAccount={() => { /* noop */ }}
        error="We couldn't prepare your download. Try again."
      />
    </StoryFrame>
  ),
};

export const Loading: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <AccountDataView onExportData={() => { /* noop */ }} onDeleteAccount={() => { /* noop */ }} loading />
    </StoryFrame>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SkeletonOverlayFrame
        overlay={
          <AccountDataView
                      onExportData={() => { /* noop */ }}
                      onDeleteAccount={() => { /* noop */ }}
                      loading
                    />
        }
      >
        <AccountDataView onExportData={() => { /* noop */ }} onDeleteAccount={() => { /* noop */ }} />
      </SkeletonOverlayFrame>
    </StoryFrame>
  ),
};
