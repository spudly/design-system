import type { Meta, StoryObj } from "@storybook/react";

import { storyImageSquare, storyImageWide } from "../../storyFixtures.js";
import { Col } from "../layout/Col.js";

import { Text } from "./Text.js";
import { Thumbnail } from "./Thumbnail.js";

const meta: Meta<typeof Thumbnail> = {
  title: "Widgets/Data Display/Thumbnail",
  component: Thumbnail,
};

export default meta;
type Story = StoryObj<typeof Thumbnail>;

export const Hero: Story = {
  render: () => (
    <Col maxWidth={430}>
      <Thumbnail src={storyImageWide} variant="hero" accessibilityLabel="Tuscan chicken, plated" />
    </Col>
  ),
};

export const Banner: Story = {
  render: () => (
    <Col maxWidth={430}>
      <Thumbnail src={storyImageWide} variant="banner" accessibilityLabel="Imported recipe photo" />
    </Col>
  ),
};

export const Row: Story = {
  render: () => (
    <Col maxWidth={430} gap="s">
      <Thumbnail src={storyImageSquare} variant="row" />
      <Text variant="hint">The 64px list-row thumbnail, cover-cropped.</Text>
    </Col>
  ),
};
