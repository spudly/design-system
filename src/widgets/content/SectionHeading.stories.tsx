import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { SectionHeading } from "./SectionHeading.js";

const meta: Meta<typeof SectionHeading> = {
  title: "Widgets/Content/SectionHeading",
  component: SectionHeading,
};

export default meta;
type Story = StoryObj<typeof SectionHeading>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430}>
      <SectionHeading>Ingredients</SectionHeading>
      <Col p="l">
        <Text variant="hint">The heading stands over its section's panel.</Text>
      </Col>
      <SectionHeading>Instructions</SectionHeading>
    </Col>
  ),
};

export const WithIcon: Story = {
  // #721: the opt-in icon form — the named glyph in the primary
  // ink beside the heading text (RecipeDetailPage's Ingredients
  // heading).
  render: () => (
    <Col maxWidth={430}>
      <SectionHeading icon="list">Ingredients</SectionHeading>
      <Col p="l">
        <Text variant="hint">The heading carries the list glyph beside its text.</Text>
      </Col>
      <SectionHeading>Instructions</SectionHeading>
    </Col>
  ),
};
