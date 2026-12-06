/* eslint-disable jsx-no-literals/no-literals -- story demo copy is not shipped UI, so it does not flow through the i18n voice system */
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { CandidateList } from "./CandidateList.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof CandidateList> = {
  title: "Widgets/Data Display/CandidateList",
  component: CandidateList,
};

export default meta;
type Story = StoryObj<typeof CandidateList>;

const CANDIDATES = [
  { id: "v4", label: "v4 — Adds the slow-cooker variant" },
  { id: "v5", label: "v5 — Doubles the sauce" },
];

function listStory(extra?: { isActivationPending?: boolean; loading?: boolean; readOnly?: boolean }): Story {
  return {
    render: () => (
      <YStack maxWidth={430} padding="$4">
        <CandidateList
          title="Ready to activate"
          candidates={extra?.readOnly || extra?.isActivationPending ? CANDIDATES.slice(0, 1) : CANDIDATES}
          {...(extra?.isActivationPending ? { isActivationPending: true } : {})}
          {...(extra?.loading ? { loading: true } : {})}
          {...(extra?.readOnly ? {} : { onActivatePress: () => { /* noop */ } })}
        />
      </YStack>
    ),
  };
}

export const Default: Story = listStory();

export const Pending: Story = listStory({ isActivationPending: true });

export const ReadOnly: Story = listStory({ readOnly: true });

export const Loading: Story = listStory({ loading: true });

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      overlay={
        <CandidateList
          title="Ready to activate"
          candidates={CANDIDATES}
          onActivatePress={() => { /* noop */ }}
          loading
        />
      }
    >
      <CandidateList
        title="Ready to activate"
        candidates={CANDIDATES}
        onActivatePress={() => { /* noop */ }}
      />
    </SkeletonOverlayFrame>
  ),
};
