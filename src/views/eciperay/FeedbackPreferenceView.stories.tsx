import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { FeedbackPreferenceView } from "./FeedbackPreferenceView.js";

const meta: Meta<typeof FeedbackPreferenceView> = {
  title: "Views/Eciperay/FeedbackPreferenceView",
  component: FeedbackPreferenceView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof FeedbackPreferenceView>;

const actions = {
  onShortcutEnabledChange: () => { /* noop */ },
  onAcceptConsent: () => { /* noop */ },
  onDeclineConsent: () => { /* noop */ },
  onWithdrawConsent: () => { /* noop */ },
  choicesHref: "/privacy/consent",
};

export const ConsentAccepted: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled
        consent={true}
        consentStatusText="Analytics consent: Accepted"
        {...actions}
      />
    </StoryFrame>
  ),
};

export const PromptOpen: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled={false}
        consent={null}
        consentStatusText="Analytics consent: Not set"
        consentPromptOpen
        {...actions}
      />
    </StoryFrame>
  ),
};

export const ShortcutUnavailable: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled={false}
        shortcutUnavailable
        unavailableHint="The feedback shortcut needs analytics, which isn't configured."
        consent={false}
        consentStatusText="Analytics consent: Declined"
        {...actions}
      />
    </StoryFrame>
  ),
};

export const Loading: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled
        consent={true}
        consentStatusText="Analytics consent: Accepted"
        {...actions}
        loading
      />
    </StoryFrame>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <SkeletonOverlayFrame
        overlay={
          <FeedbackPreferenceView
                      shortcutEnabled
                      consent={true}
                      consentStatusText="Analytics consent: Accepted"
                      {...actions}
                      loading
                    />
        }
      >
        <FeedbackPreferenceView
                  shortcutEnabled
                  consent={true}
                  consentStatusText="Analytics consent: Accepted"
                  {...actions}
                />
      </SkeletonOverlayFrame>
    </StoryFrame>
  ),
};

export const NoConsent: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled
        onShortcutEnabledChange={() => { /* noop */ }}
        choicesHref="/privacy/consent"
      />
    </StoryFrame>
  ),
};

export const LongLabels: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <FeedbackPreferenceView
        shortcutEnabled={false}
        consent={false}
        consentStatusText="Analytics consent: Declined"
        acceptLongLabel="Accept analytics consent"
        declineLongLabel="Decline analytics consent"
        {...actions}
      />
    </StoryFrame>
  ),
};
