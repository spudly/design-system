import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { LogEntryCard } from "./LogEntryCard.js";

const meta: Meta<typeof LogEntryCard> = {
  title: "Views/Eciperay/LogEntryCard",
  component: LogEntryCard,
};

export default meta;
type Story = StoryObj<typeof LogEntryCard>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <LogEntryCard
        dateLabel="Oct 12, 2026"
        starRating={4}
        notes="Kids asked for seconds. Needed a pinch more salt."
        onDeletePress={() => { /* noop */ }}
        deleteAccessibilityLabel="Delete cook log 1 from Oct 12, 2026"
      />
    </Col>
  ),
};

export const WithoutAction: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <LogEntryCard dateLabel="Sep 28, 2026" starRating={5} />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <LogEntryCard
        dateLabel="Oct 12, 2026"
        starRating={4}
        notes="Kids asked for seconds. Needed a pinch more salt."
        onDeletePress={() => { /* noop */ }}
        deleteAccessibilityLabel="Delete cook log 1 from Oct 12, 2026"
        loading
      />
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <LogEntryCard
                  dateLabel="Oct 12, 2026"
                  starRating={4}
                  notes="Kids asked for seconds. Needed a pinch more salt."
                  onDeletePress={() => { /* noop */ }}
                  deleteAccessibilityLabel="Delete cook log 1 from Oct 12, 2026"
                  loading
                />
      }
    >
      <LogEntryCard
              dateLabel="Oct 12, 2026"
              starRating={4}
              notes="Kids asked for seconds. Needed a pinch more salt."
              onDeletePress={() => { /* noop */ }}
              deleteAccessibilityLabel="Delete cook log 1 from Oct 12, 2026"
            />
    </SkeletonOverlayFrame>
  ),
};
