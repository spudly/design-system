/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";

import { Button } from "./Button.js";

const meta: Meta<typeof Button> = {
  title: "Widgets/Actions & Navigation/Button",
  component: Button,
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "danger", "accent"],
    },
    ghost: {
      control: "boolean",
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    disabled: {
      control: "boolean",
    },
    href: {
      control: "text",
    },
    accessibilityLabel: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

const noop = () => { /* noop */ };

export const Primary: Story = {
  args: { variant: "primary", size: "md", children: "Save recipe" },
};

export const Secondary: Story = {
  args: { variant: "secondary", size: "md", children: "Cancel" },
};

export const Ghost: Story = {
  // The ghost PROP composed with each real variant (#463): the
  // background is transparent, there is no border, and the ink
  // matches the variant (primary $primary, secondary gray10,
  // danger danger7).
  render: () => (
    <Row gap="m" middle>
      <Button ghost>Ghost primary</Button>
      <Button ghost variant="secondary">
        Ghost secondary
      </Button>
      <Button ghost variant="danger">
        Ghost danger
      </Button>
    </Row>
  ),
};

export const Danger: Story = {
  args: { variant: "danger", size: "md", children: "Delete recipe" },
};

export const Accent: Story = {
  args: { variant: "accent", size: "md", children: "Finish — mark memorized" },
};

export const Sizes: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </Row>
  ),
};

export const Disabled: Story = {
  args: { variant: "primary", size: "md", disabled: true, children: "Saving…" },
};

export const AllVariants: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button ghost>Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="accent">Accent</Button>
    </Row>
  ),
};

export const WithIcon: Story = {
  args: {
    variant: "primary",
    size: "md",
    icon: "print",
    children: "Print recipe",
    onPress: noop,
  },
};

export const WithIconVariants: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button variant="primary" icon="add" onPress={noop}>
        Add recipe
      </Button>
      <Button variant="secondary" icon="print" onPress={noop}>
        Print
      </Button>
      <Button ghost icon="share" onPress={noop}>
        Share
      </Button>
      <Button variant="danger" icon="warning" onPress={noop}>
        Delete
      </Button>
    </Row>
  ),
};

export const IconOnly: Story = {
  args: {
    variant: "secondary",
    size: "md",
    icon: "print",
    accessibilityLabel: "Print recipe",
    onPress: noop,
  },
};

export const IconOnlyVariants: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button variant="primary" icon="add" accessibilityLabel="Add recipe" onPress={noop} />
      <Button variant="secondary" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
      <Button ghost icon="share" accessibilityLabel="Share recipe" onPress={noop} />
      <Button variant="danger" icon="warning" accessibilityLabel="Delete recipe" onPress={noop} />
    </Row>
  ),
};

export const IconSizes: Story = {
  render: () => (
    <Col gap="m">
      <Row gap="m" middle>
        <Button size="sm" icon="print" onPress={noop}>
          Print
        </Button>
        <Button size="md" icon="print" onPress={noop}>
          Print
        </Button>
        <Button size="lg" icon="print" onPress={noop}>
          Print
        </Button>
      </Row>
      <Row gap="m" middle>
        <Button size="sm" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
        <Button size="md" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
        <Button size="lg" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
      </Row>
    </Col>
  ),
};

export const IconDisabled: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button icon="print" disabled onPress={noop}>
        Print recipe
      </Button>
      <Button icon="print" accessibilityLabel="Print recipe" disabled onPress={noop} />
    </Row>
  ),
};

function IconPressCounterDemo() {
  const [count, setCount] = useState(0);
  return (
    <Col gap="m">
      <Button
        icon="add"
        accessibilityLabel="Add one"
        variant="primary"
        onPress={() => {
          setCount((current) => current + 1);
        }}
      />
      <Text>Pressed {count} times</Text>
    </Col>
  );
}

export const IconPressCounter: Story = { render: () => <IconPressCounterDemo /> };

export const Link: Story = {
  args: { variant: "primary", size: "md", href: "/recipes", children: "Browse recipes" },
};

export const LinkVariants: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button variant="primary" href="/recipes">
        Browse recipes
      </Button>
      <Button variant="secondary" href="/sign-in">
        Sign in
      </Button>
      <Button ghost href="/about">
        Learn more
      </Button>
      <Button variant="danger" href="/account/delete">
        Delete account
      </Button>
    </Row>
  ),
};

export const LinkSizes: Story = {
  render: () => (
    <Row gap="m" middle>
      <Button size="sm" href="/recipes">
        Small
      </Button>
      <Button size="md" href="/recipes">
        Medium
      </Button>
      <Button size="lg" href="/recipes">
        Large
      </Button>
    </Row>
  ),
};

export const LinkDisabled: Story = {
  args: {
    variant: "primary",
    size: "md",
    href: "/recipes",
    disabled: true,
    children: "Browse recipes",
  },
};

function ToggleDemo() {
  const [picked, setPicked] = useState("½");
  return (
    <Col gap="m">
      <Row gap="s" middle>
        {["½", "1", "2", "3"].map((amount) => {
          return (
            <Button
              key={amount}
              variant="secondary"
              size="sm"
              selected={picked === amount}
              onPress={() => {
                setPicked(amount);
              }}
            >
              {amount}×
            </Button>
          );
        })}
      </Row>
      <Text>Selected: {picked}×</Text>
    </Col>
  );
}

export const Toggle: Story = { render: () => <ToggleDemo /> };

export const ToggleStates: Story = {
  render: () => (
    <Row gap="s" middle>
      <Button variant="secondary" size="sm" selected={false} onPress={noop}>
        Unselected
      </Button>
      <Button variant="secondary" size="sm" selected onPress={noop}>
        Selected
      </Button>
      <Button variant="secondary" size="sm" selected disabled onPress={noop}>
        Selected disabled
      </Button>
    </Row>
  ),
};
