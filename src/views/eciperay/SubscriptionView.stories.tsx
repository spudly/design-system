import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { SubscriptionView } from "./SubscriptionView.js";

const meta: Meta<typeof SubscriptionView> = {
  title: "Views/Eciperay/SubscriptionView",
  component: SubscriptionView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof SubscriptionView>;

export const Active: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SubscriptionView
        planLabel="Plus plan"
        statusText="Your Plus plan is active and renews on Dec 1, 2026."
        onManage={() => { /* noop */ }}
        onRefresh={() => { /* noop */ }}
        portalUrl="https://example.com/portal"
      />
    </StoryFrame>
  ),
};

export const FreeUpsell: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SubscriptionView
        upsellText="You're on the free plan. Upgrade to Plus for meal planning and nutrition goals."
        onManage={() => { /* noop */ }}
        manageLabel="See Plus"
      />
    </StoryFrame>
  ),
};

export const Loading: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SubscriptionView loading />
    </StoryFrame>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
function LoadingOverlayStory() {
  return (
    <StoryFrame variant="panel">
      <SkeletonOverlayFrame
        overlay={
          <SubscriptionView
                      planLabel="Plus plan"
                      statusText="Your Plus plan is active and renews on Dec 1, 2026."
                      onManage={() => { /* noop */ }}
                      onRefresh={() => { /* noop */ }}
                      portalUrl="https://example.com/portal"
                      loading
                    />
        }
      >
        <SubscriptionView
                  planLabel="Plus plan"
                  statusText="Your Plus plan is active and renews on Dec 1, 2026."
                  onManage={() => { /* noop */ }}
                  onRefresh={() => { /* noop */ }}
                  portalUrl="https://example.com/portal"
                />
      </SkeletonOverlayFrame>
    </StoryFrame>
  );
}

export const LoadingOverlay: Story = {
  render: () => <LoadingOverlayStory />,
};
