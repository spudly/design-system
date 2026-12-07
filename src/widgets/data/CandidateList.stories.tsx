import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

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
      <Col maxWidth={430} p="l">
        <CandidateList
          title="Ready to activate"
          candidates={extra?.readOnly || extra?.isActivationPending ? CANDIDATES.slice(0, 1) : CANDIDATES}
          {...(extra?.isActivationPending ? { isActivationPending: true } : {})}
          {...(extra?.loading ? { loading: true } : {})}
          {...(extra?.readOnly ? {} : { onActivatePress: () => { /* noop */ } })}
        />
      </Col>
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
      maxWidth={430}
      p="l"
      overlayPadded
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
