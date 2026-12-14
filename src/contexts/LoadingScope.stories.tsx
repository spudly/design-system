import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../widgets/data/Text.js";
import { Col } from "../widgets/layout/Col.js";

import { LoadingScope, useLoadingScope } from "./LoadingScope.js";

/**
 * A stand-in internal piece: it renders no loading prop of its
 * own — the scope alone decides whether it shows its content or
 * its loading stand-in, exactly as the composites' sub-parts do.
 */
function ScopeProbe() {
  const loading = useLoadingScope();
  return <Text>{loading ? "Loading — pieces swap content for skeletons" : "Idle — real content renders"}</Text>;
}

const meta: Meta<typeof LoadingScope> = {
  title: "Widgets/Feedback & Loading/LoadingScope",
  component: LoadingScope,
  argTypes: {
    active: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof LoadingScope>;

export const Active: Story = {
  args: { active: true },
  render: (args) => (
    <Col maxWidth={430} p="l">
      <LoadingScope {...args}>
        <ScopeProbe />
      </LoadingScope>
    </Col>
  ),
};

export const Idle: Story = {
  args: { active: false },
  render: (args) => (
    <Col maxWidth={430} p="l">
      <LoadingScope {...args}>
        <ScopeProbe />
      </LoadingScope>
    </Col>
  ),
};
