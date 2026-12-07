import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { FieldLabel } from "./FieldLabel.js";
import { TextField } from "./TextField.js";

const meta: Meta<typeof FieldLabel> = {
  title: "Widgets/Form/FieldLabel",
  component: FieldLabel,
};

export default meta;
type Story = StoryObj<typeof FieldLabel>;

export const Default: Story = {
  render: () => (
    <Col p="l" gap="l" maxWidth={430}>
      <Col gap="xs">
        <FieldLabel>Title</FieldLabel>
        <Text variant="hint">The label treatment every form field and labeled group shares.</Text>
      </Col>
    </Col>
  ),
};

export const Associated: Story = {
  render: () => (
    <Col p="l" gap="l" maxWidth={430}>
      <Col gap="xs">
        <FieldLabel htmlFor="field-label-title">Title</FieldLabel>
        <TextField
          id="field-label-title"
          accessibilityLabel="Title"
          value="Tuscan chicken"
          onChangeText={() => { /* noop */ }}
        />
        <Text variant="hint">
          With `htmlFor` the web rendering is a real label element naming the field; clicking it
          focuses the field.
        </Text>
      </Col>
    </Col>
  ),
};
