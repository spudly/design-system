import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { RatingsCard } from "./RatingsCard.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof RatingsCard> = {
  title: "Widgets/Data Display/RatingsCard",
  component: RatingsCard,
};

export default meta;
type Story = StoryObj<typeof RatingsCard>;

export const Default: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [viewer, setViewer] = useState<number | null>(4);
    return (
      <YStack maxWidth={430} padding="$4">
        <RatingsCard
          ratings={{
            community: { stars: "★★★★☆", label: "4.6 (9)" },
            viewer: { value: viewer },
          }}
          onViewerRatingChange={setViewer}
        />
      </YStack>
    );
  },
};

export const Loading: Story = {
  render: () => (
    <YStack maxWidth={430} padding="$4">
      <RatingsCard
        ratings={{
          community: { stars: "★★★★☆", label: "4.6 (9)" },
          viewer: { value: 4 },
        }}
        onViewerRatingChange={() => { /* noop */ }}
        loading
      />
    </YStack>
  ),
};

const RATINGS = {
  community: { stars: "★★★★☆", label: "4.6 (9)" },
  viewer: { value: 4 },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      overlay={
        <RatingsCard ratings={RATINGS} onViewerRatingChange={() => { /* noop */ }} loading />
      }
    >
      <RatingsCard ratings={RATINGS} onViewerRatingChange={() => { /* noop */ }} />
    </SkeletonOverlayFrame>
  ),
};

export const NoRatingsYet: Story = {
  render: () => (
    <YStack maxWidth={430} padding="$4">
      <RatingsCard ratings={{ community: null, viewer: null }} onViewerRatingChange={undefined} />
    </YStack>
  ),
};

export const Stale: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [viewer, setViewer] = useState<number | null>(3);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [viewerIsStale, setViewerIsStale] = useState(true);
    return (
      <YStack maxWidth={430} padding="$4">
        <RatingsCard
          ratings={{
            community: { stars: "★★★★☆", label: "4.6 (9)", hasStaleRatings: true },
            viewer: { value: viewer, isStale: viewerIsStale },
          }}
          onViewerRatingChange={(stars) => {
            setViewer(stars);
            setViewerIsStale(false);
          }}
        />
      </YStack>
    );
  },
};
