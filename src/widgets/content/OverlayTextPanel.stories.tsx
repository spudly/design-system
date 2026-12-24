import type { Meta, StoryObj } from "@storybook/react";

import { tokens } from "../../tokens/tokens.js";
import { Col } from "../layout/Col.js";

import { OverlayTextPanel } from "./OverlayTextPanel.js";

const meta: Meta<typeof OverlayTextPanel> = {
  title: "Widgets/Content/OverlayTextPanel",
  component: OverlayTextPanel,
};

export default meta;
type Story = StoryObj<typeof OverlayTextPanel>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} backgroundColor={tokens.colors.gray.gray9} p="l">
      <OverlayTextPanel heading="Panel heading" lines={["First line", "Second line"]} />
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430} backgroundColor={tokens.colors.gray.gray9} p="l">
      <OverlayTextPanel heading="Panel heading" lines={["First line", "Second line"]} loading />
    </Col>
  ),
};
