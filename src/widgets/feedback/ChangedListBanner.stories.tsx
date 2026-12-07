import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";
import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { ChangedListBanner } from "./ChangedListBanner.js";

const meta: Meta<typeof ChangedListBanner> = {
  title: "Widgets/Feedback & Loading/ChangedListBanner",
  component: ChangedListBanner,
};

export default meta;
type Story = StoryObj<typeof ChangedListBanner>;

function BannerDemo() {
  const [count, setCount] = useState(0);
  return (
    <Col maxWidth={430} gap="s">
      <ChangedListBanner
        label="Ingredients differ from the parent version (2 changed)."
        onRevert={() => {
          setCount((current) => current + 1);
        }}
      />
      <Text variant="hint">{`Reverted ${count} times`}</Text>
    </Col>
  );
}

export const Default: Story = { render: () => <BannerDemo /> };

export const WithoutRevert: Story = {
  render: () => (
    <Col maxWidth={430}>
      <ChangedListBanner label="Instructions differ from the parent version (1 changed)." />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430}>
      <ChangedListBanner
        label="Ingredients differ from the parent version (2 changed)."
        onRevert={() => { /* noop */ }}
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
        <ChangedListBanner
                  label="Ingredients differ from the parent version (2 changed)."
                  onRevert={() => { /* noop */ }}
                  loading
                />
      }
    >
      <ChangedListBanner
              label="Ingredients differ from the parent version (2 changed)."
              onRevert={() => { /* noop */ }}
            />
    </SkeletonOverlayFrame>
  ),
};
