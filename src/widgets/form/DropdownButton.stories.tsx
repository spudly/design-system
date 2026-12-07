import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";

import { Dropdown } from "./Dropdown.js";
import { DropdownButton } from "./DropdownButton.js";

const meta: Meta<typeof DropdownButton> = {
  title: "Widgets/Form/DropdownButton",
  component: DropdownButton,
};

export default meta;
type Story = StoryObj<typeof DropdownButton>;

function Panel() {
  return (
    <Col p="s">
      <Text>Menu content</Text>
    </Col>
  );
}

export const Labeled: Story = {
  render: () => (
    <Dropdown accessibilityLabel="Actions" trigger={<DropdownButton label="Actions" />}>
      <Panel />
    </Dropdown>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Dropdown accessibilityLabel="Share" trigger={<DropdownButton label="Share" icon="share" />}>
      <Panel />
    </Dropdown>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <Dropdown
      accessibilityLabel="Account menu"
      trigger={<DropdownButton icon="profile" accessibilityLabel="Account menu" />}
    >
      <Panel />
    </Dropdown>
  ),
};

export const Variants: Story = {
  render: () => (
    <Row gap="m">
      <Dropdown
        accessibilityLabel="Primary"
        trigger={<DropdownButton label="Primary" variant="primary" />}
      >
        <Panel />
      </Dropdown>
      <Dropdown accessibilityLabel="Secondary" trigger={<DropdownButton label="Secondary" />}>
        <Panel />
      </Dropdown>
      <Dropdown accessibilityLabel="Ghost" trigger={<DropdownButton label="Ghost" ghost />}>
        <Panel />
      </Dropdown>
    </Row>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Dropdown
      accessibilityLabel="Unavailable"
      trigger={<DropdownButton label="Unavailable" disabled />}
    >
      <Panel />
    </Dropdown>
  ),
};
