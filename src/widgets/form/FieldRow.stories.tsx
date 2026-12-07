import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../actions/Button.js";
import { Col } from "../layout/Col.js";

import { FieldRow } from "./FieldRow.js";
import { SearchField } from "./SearchField.js";

const meta: Meta<typeof FieldRow> = {
  title: "Widgets/Form/FieldRow",
  component: FieldRow,
};

export default meta;
type Story = StoryObj<typeof FieldRow>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430}>
      <FieldRow>
        <SearchField grow value="" onChangeText={() => { /* noop */ }} placeholder="e.g. Ether 12:27" />
        <Button>Search</Button>
      </FieldRow>
    </Col>
  ),
};

export const SmallAction: Story = {
  render: () => (
    <Col maxWidth={430}>
      <FieldRow>
        <SearchField
          grow
          value=""
          onChangeText={() => { /* noop */ }}
          placeholder="Search recipes…"
          aria-label="Search recipes"
        />
        <Button variant="secondary" size="sm" accessibilityLabel="Add a filter">
          Filters
        </Button>
      </FieldRow>
    </Col>
  ),
};
