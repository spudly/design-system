import type { Meta, StoryObj } from "@storybook/react";

import { RevertAction } from "../../views/eciperay/RevertAction.js";
import { Col } from "../layout/Col.js";

import { LabeledField } from "./LabeledField.js";
import { TextAreaField } from "./TextAreaField.js";
import { TextField } from "./TextField.js";

const meta: Meta<typeof LabeledField> = {
  title: "Widgets/Form/LabeledField",
  component: LabeledField,
};

export default meta;
type Story = StoryObj<typeof LabeledField>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430}>
      <LabeledField label="Title" fieldId="title">
        <TextField
          id="title"
          accessibilityLabel="Title"
          value="Tuscan chicken"
          onChangeText={() => { /* noop */ }}
        />
      </LabeledField>
    </Col>
  ),
};

export const WithAction: Story = {
  render: () => (
    <Col maxWidth={430}>
      <LabeledField
        label="Title"
        fieldId="title"
        action={<RevertAction label="Chicken, plain" onPress={() => { /* noop */ }} />}
      >
        <TextField
          id="title"
          accessibilityLabel="Title"
          changed
          value="Tuscan chicken"
          onChangeText={() => { /* noop */ }}
        />
      </LabeledField>
    </Col>
  ),
};

export const WithError: Story = {
  render: () => (
    <Col maxWidth={430}>
      <LabeledField
        label="Description"
        fieldId="description"
        error="Description could not be generated. Try again."
      >
        <TextAreaField
          id="description"
          accessibilityLabel="Description"
          numberOfLines={3}
          value=""
          onChangeText={() => { /* noop */ }}
        />
      </LabeledField>
    </Col>
  ),
};
