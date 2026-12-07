import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { SelectField, type SelectOption } from "./SelectField.js";

const meta: Meta<typeof SelectField> = {
  title: "Widgets/Form/SelectField",
  component: SelectField,
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    error: { control: "text" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof SelectField>;

const statusOptions: SelectOption[] = [
  { value: "draft", label: "Draft" },
  { value: "evolving", label: "Evolving" },
  { value: "final", label: "Final" },
];

function SelectDemo(props: React.ComponentProps<typeof SelectField>) {
  const { value: initialValue, onValueChange: _ignored, options, ...rest } = props;
  const [value, setValue] = useState(initialValue ?? "");
  return (
    <Col maxWidth={320}>
      <SelectField {...rest} options={options} value={value} onValueChange={setValue} />
    </Col>
  );
}

export const Default: Story = {
  args: { label: "Recipe status", options: statusOptions, value: "evolving" },
  render: (args) => <SelectDemo {...args} />,
};

export const WithError: Story = {
  args: {
    label: "Recipe status",
    options: statusOptions,
    value: "evolving",
    error: "Please choose a status.",
  },
  render: (args) => <SelectDemo {...args} />,
};

export const CustomPlaceholder: Story = {
  args: {
    label: "Meal type",
    options: [
      { value: "breakfast", label: "Breakfast" },
      { value: "lunch", label: "Lunch" },
      { value: "dinner", label: "Dinner" },
    ],
    value: "",
    placeholder: "Choose a meal…",
  },
  render: (args) => <SelectDemo {...args} />,
};

export const Disabled: Story = {
  args: { label: "Recipe status", options: statusOptions, value: "evolving", disabled: true },
  render: (args) => <SelectDemo {...args} />,
};
