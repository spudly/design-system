import type { Meta, StoryObj } from "@storybook/react";

import { Card } from "../layout/Card.js";
import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { Button } from "./Button.js";
import { ButtonRow } from "./ButtonRow.js";

const meta: Meta<typeof ButtonRow> = {
  title: "Widgets/Actions & Navigation/ButtonRow",
  component: ButtonRow,
};

export default meta;
type Story = StoryObj<typeof ButtonRow>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={360} gap="s">
      <Text>
        Tender chicken, garlic cream sauce with spinach and sun-dried tomatoes — the button row
        below follows the content at the separation this parent stack's gap supplies; the bar
        carries no margin of its own.
      </Text>
      <ButtonRow>
        <Button>Shopping list</Button>
        <Button variant="secondary">Edit</Button>
      </ButtonRow>
    </Col>
  ),
};

export const Equal: Story = {
  render: () => (
    <Col width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Learn more</Button>
      </ButtonRow>
    </Col>
  ),
};

export const EqualThreeButtons: Story = {
  render: () => (
    <Col width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Save a copy</Button>
        <Button variant="secondary">Get the mobile app</Button>
      </ButtonRow>
    </Col>
  ),
};

export const EqualInCard: Story = {
  render: () => (
    <Col width={400} maxWidth="100%">
      <Card>
        <ButtonRow equal>
          <Button variant="primary">Get started</Button>
          <Button variant="secondary">Save a copy</Button>
          <Button variant="secondary">Get the mobile app</Button>
        </ButtonRow>
      </Card>
    </Col>
  ),
};
