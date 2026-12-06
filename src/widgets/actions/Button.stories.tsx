/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { XStack, YStack } from "tamagui";

import { Text } from "../data/Text.js";

import { Button } from "./Button.js";

const ghostPrimaryCopy = "Ghost primary";
const ghostSecondaryCopy = "Ghost secondary";
const ghostDangerCopy = "Ghost danger";
const smallCopy = "Small";
const mediumCopy = "Medium";
const largeCopy = "Large";
const primaryCopy = "Primary";
const secondaryCopy = "Secondary";
const ghostCopy = "Ghost";
const dangerCopy = "Danger";
const accentCopy = "Accent";
const addRecipeCopy = "Add recipe";
const printCopy = "Print";
const shareCopy = "Share";
const deleteCopy = "Delete";
const printRecipeCopy = "Print recipe";
const pressedCopy = "Pressed";
const timesCopy = "times";
const browseRecipesCopy = "Browse recipes";
const signInCopy = "Sign in";
const learnMoreCopy = "Learn more";
const deleteAccountCopy = "Delete account";
const selectedPrefixCopy = "Selected:";
const unselectedCopy = "Unselected";
const selectedCopy = "Selected";
const selectedDisabledCopy = "Selected disabled";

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
    <XStack gap={12} alignItems="center">
      <Button ghost>{ghostPrimaryCopy}</Button>
      <Button ghost variant="secondary">
        {ghostSecondaryCopy}
      </Button>
      <Button ghost variant="danger">
        {ghostDangerCopy}
      </Button>
    </XStack>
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
    <XStack gap={12} alignItems="center">
      <Button size="sm">{smallCopy}</Button>
      <Button size="md">{mediumCopy}</Button>
      <Button size="lg">{largeCopy}</Button>
    </XStack>
  ),
};

export const Disabled: Story = {
  args: { variant: "primary", size: "md", disabled: true, children: "Saving…" },
};

export const AllVariants: Story = {
  render: () => (
    <XStack gap={12} alignItems="center">
      <Button variant="primary">{primaryCopy}</Button>
      <Button variant="secondary">{secondaryCopy}</Button>
      <Button ghost>{ghostCopy}</Button>
      <Button variant="danger">{dangerCopy}</Button>
      <Button variant="accent">{accentCopy}</Button>
    </XStack>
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
    <XStack gap={12} alignItems="center">
      <Button variant="primary" icon="add" onPress={noop}>
        {addRecipeCopy}
      </Button>
      <Button variant="secondary" icon="print" onPress={noop}>
        {printCopy}
      </Button>
      <Button ghost icon="share" onPress={noop}>
        {shareCopy}
      </Button>
      <Button variant="danger" icon="warning" onPress={noop}>
        {deleteCopy}
      </Button>
    </XStack>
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
    <XStack gap={12} alignItems="center">
      <Button variant="primary" icon="add" accessibilityLabel="Add recipe" onPress={noop} />
      <Button variant="secondary" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
      <Button ghost icon="share" accessibilityLabel="Share recipe" onPress={noop} />
      <Button variant="danger" icon="warning" accessibilityLabel="Delete recipe" onPress={noop} />
    </XStack>
  ),
};

export const IconSizes: Story = {
  render: () => (
    <YStack gap={12}>
      <XStack gap={12} alignItems="center">
        <Button size="sm" icon="print" onPress={noop}>
          {printCopy}
        </Button>
        <Button size="md" icon="print" onPress={noop}>
          {printCopy}
        </Button>
        <Button size="lg" icon="print" onPress={noop}>
          {printCopy}
        </Button>
      </XStack>
      <XStack gap={12} alignItems="center">
        <Button size="sm" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
        <Button size="md" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
        <Button size="lg" icon="print" accessibilityLabel="Print recipe" onPress={noop} />
      </XStack>
    </YStack>
  ),
};

export const IconDisabled: Story = {
  render: () => (
    <XStack gap={12} alignItems="center">
      <Button icon="print" disabled onPress={noop}>
        {printRecipeCopy}
      </Button>
      <Button icon="print" accessibilityLabel="Print recipe" disabled onPress={noop} />
    </XStack>
  ),
};

function IconPressCounterDemo() {
  const [count, setCount] = useState(0);
  return (
    <YStack gap={12}>
      <Button
        icon="add"
        accessibilityLabel="Add one"
        variant="primary"
        onPress={() => {
          setCount((current) => current + 1);
        }}
      />
      <Text>{pressedCopy} {count} {timesCopy}</Text>
    </YStack>
  );
}

export const IconPressCounter: Story = { render: () => <IconPressCounterDemo /> };

export const Link: Story = {
  args: { variant: "primary", size: "md", href: "/recipes", children: "Browse recipes" },
};

export const LinkVariants: Story = {
  render: () => (
    <XStack gap={12} alignItems="center">
      <Button variant="primary" href="/recipes">
        {browseRecipesCopy}
      </Button>
      <Button variant="secondary" href="/sign-in">
        {signInCopy}
      </Button>
      <Button ghost href="/about">
        {learnMoreCopy}
      </Button>
      <Button variant="danger" href="/account/delete">
        {deleteAccountCopy}
      </Button>
    </XStack>
  ),
};

export const LinkSizes: Story = {
  render: () => (
    <XStack gap={12} alignItems="center">
      <Button size="sm" href="/recipes">
        {smallCopy}
      </Button>
      <Button size="md" href="/recipes">
        {mediumCopy}
      </Button>
      <Button size="lg" href="/recipes">
        {largeCopy}
      </Button>
    </XStack>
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
    <YStack gap={12}>
      <XStack gap={8} alignItems="center">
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
      </XStack>
      <Text>{selectedPrefixCopy} {picked}×</Text>
    </YStack>
  );
}

export const Toggle: Story = { render: () => <ToggleDemo /> };

export const ToggleStates: Story = {
  render: () => (
    <XStack gap={8} alignItems="center">
      <Button variant="secondary" size="sm" selected={false} onPress={noop}>
        {unselectedCopy}
      </Button>
      <Button variant="secondary" size="sm" selected onPress={noop}>
        {selectedCopy}
      </Button>
      <Button variant="secondary" size="sm" selected disabled onPress={noop}>
        {selectedDisabledCopy}
      </Button>
    </XStack>
  ),
};
