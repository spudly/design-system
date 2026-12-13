import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "tamagui";

import { Col } from "../layout/Col.js";

import { FieldShell } from "./FieldShell.js";

const meta: Meta<typeof FieldShell> = {
  title: "Widgets/Form/FieldShell",
  component: FieldShell,
};

export default meta;
type Story = StoryObj<typeof FieldShell>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <FieldShell label="Recipe name" id="field-shell-recipe-name">
        {({ submitEditingProps, compositionProps }) => (
          <Input
            id="field-shell-recipe-name"
            placeholder="e.g. Weeknight pasta"
            {...compositionProps}
            {...submitEditingProps}
          />
        )}
      </FieldShell>
    </Col>
  ),
};

export const WithoutLabel: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <FieldShell id="field-shell-search">
        {({ submitEditingProps, compositionProps }) => (
          <Input
            id="field-shell-search"
            placeholder="Search recipes…"
            aria-label="Search recipes"
            {...compositionProps}
            {...submitEditingProps}
          />
        )}
      </FieldShell>
    </Col>
  ),
};
