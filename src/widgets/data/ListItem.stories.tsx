import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { ListItem } from "./ListItem.js";
import { Text } from "./Text.js";
import { SkeletonOverlayFrame } from "./skeletonOverlay.js";

const meta: Meta<typeof ListItem> = {
  title: "Widgets/Data Display/ListItem",
  component: ListItem,
};

export default meta;
type Story = StoryObj<typeof ListItem>;

/**
 * Press readout: the "Row presses: N" line under the row
 * counts row presses, so pointer and Enter/Space activation
 * are observable in Storybook.
 */
function PrefixedDemo() {
  const [presses, setPresses] = useState(0);
  return (
    <Col maxWidth={430} gap="s">
      <ListItem
        prefix="Meal · "
        title="Taco Tuesday"
        subtitle="Serves 4 · 2,150 cal"
        onPress={() => { setPresses((count) => count + 1); }}
      />
      <Text>Row presses: {presses}</Text>
    </Col>
  );
}

export const Prefixed: Story = { render: () => <PrefixedDemo /> };

export const Plain: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <ListItem {...args} />
    </Col>
  ),
  args: {
    title: "Garlic cream chicken",
    onPress: () => { /* noop */ },
  },
};

export const Disabled: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <ListItem {...args} />
    </Col>
  ),
  args: {
    prefix: "Recipe · ",
    title: "Shared stew",
    titleSuffix: " (unavailable)",
    subtitle: "Serves 6",
    isDisabled: true,
    onPress: () => { /* noop */ },
  },
};

export const Loading: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <ListItem {...args} />
    </Col>
  ),
  args: {
    prefix: "Meal · ",
    title: "Taco Tuesday",
    subtitle: "Serves 4 · 2,150 cal",
    onPress: () => { /* noop */ },
    loading: true,
  },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <ListItem
                  prefix="Meal · "
                  title="Taco Tuesday"
                  subtitle="Serves 4 · 2,150 cal"
                  onPress={() => { /* noop */ }}
                  loading
                />
      }
    >
      <ListItem
              prefix="Meal · "
              title="Taco Tuesday"
              subtitle="Serves 4 · 2,150 cal"
              onPress={() => { /* noop */ }}
            />
    </SkeletonOverlayFrame>
  ),
};
