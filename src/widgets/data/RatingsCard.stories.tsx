import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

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
      <Col maxWidth={430} p="l">
        <RatingsCard
          ratings={{
            community: { stars: "★★★★☆", label: "4.6 (9)" },
            viewer: { value: viewer },
          }}
          onViewerRatingChange={setViewer}
        />
      </Col>
    );
  },
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <RatingsCard
        ratings={{
          community: { stars: "★★★★☆", label: "4.6 (9)" },
          viewer: { value: 4 },
        }}
        onViewerRatingChange={() => { /* noop */ }}
        loading
      />
    </Col>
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
      maxWidth={430}
      p="l"
      overlayPadded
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
    <Col maxWidth={430} p="l">
      <RatingsCard ratings={{ community: null, viewer: null }} onViewerRatingChange={undefined} />
    </Col>
  ),
};

export const Stale: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [viewer, setViewer] = useState<number | null>(3);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [viewerIsStale, setViewerIsStale] = useState(true);
    return (
      <Col maxWidth={430} p="l">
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
      </Col>
    );
  },
};
