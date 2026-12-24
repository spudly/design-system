import type { Meta, StoryObj } from "@storybook/react";

import { tokens } from "../../tokens/tokens.js";
import { Col } from "../layout/Col.js";

import { RatingStars } from "./RatingStars.js";

const meta: Meta<typeof RatingStars> = {
  title: "Widgets/Form/RatingStars",
  component: RatingStars,
};

export default meta;
type Story = StoryObj<typeof RatingStars>;

export const Rated: Story = {
  render: () => (
    <Col>
      <RatingStars rating={4} />
      <RatingStars rating={2.4} />
    </Col>
  ),
};

export const Unrated: Story = {
  render: () => (
    <Col>
      <RatingStars rating={null} />
    </Col>
  ),
};

export const Outlined: Story = {
  render: () => (
    <Col>
      <Col backgroundColor="$surfaceRaised" p="s">
        <RatingStars rating={4} size="lg" outlined />
      </Col>
      <Col backgroundColor={tokens.colors.gray.gray10} p="s">
        <RatingStars rating={4} size="lg" outlined />
        <RatingStars rating={null} size="lg" outlined collapseWhenUnrated />
      </Col>
    </Col>
  ),
};

export const Pressable: Story = {
  render: () => (
    <Col>
      <RatingStars
        rating={3}
        accessibilityLabel="Log a cook, rated 3 out of 5 stars"
        onPress={() => { /* noop */ }}
      />
    </Col>
  ),
};
