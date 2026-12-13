import type { Meta, StoryObj } from "@storybook/react";

import { FieldError } from "./FieldError.js";

const meta: Meta<typeof FieldError> = {
  title: "Widgets/Form/FieldError",
  component: FieldError,
  argTypes: {
    error: { control: "text" },
    id: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof FieldError>;

export const Default: Story = {
  args: { error: "Name is required.", id: "name-error" },
};

export const WithoutId: Story = {
  args: { error: "Value is out of range." },
};
