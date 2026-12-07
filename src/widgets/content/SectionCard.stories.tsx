import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../actions/Button.js";
import { ListItem } from "../data/ListItem.js";
import { Text } from "../data/Text.js";
import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { SectionCard } from "./SectionCard.js";

const meta: Meta<typeof SectionCard> = {
  title: "Widgets/Content/SectionCard",
  component: SectionCard,
  argTypes: {
    title: { control: "text" },
    variant: {
      control: "select",
      options: ["default", "bordered", "muted", "elevated"],
    },
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- story intentionally covers the deprecated elevated prop kept for existing consumers, alongside the variant form
    elevated: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof SectionCard>;

export const Default: Story = {
  args: { title: "API access tokens" },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <Text variant="body">
        Tokens let scripts and integrations act on your behalf. Keep them secret.
      </Text>
    </SectionCard>
  ),
};

export const WithAction: Story = {
  args: { title: "Profile" },
  render: (args) => (
    <SectionCard
      {...args}
      style={{ maxWidth: 480 }}
      action={
        <Button ghost size="sm">
          Edit
        </Button>
      }
    >
      <Text variant="body">Stephen</Text>
      <Text variant="hint">stephen@example.com</Text>
    </SectionCard>
  ),
};

export const Elevated: Story = {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- story intentionally covers the deprecated elevated prop kept for existing consumers, alongside the variant form
  args: { title: "Nutrition goals", elevated: true },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <Text variant="body">Daily calorie target: 2,200</Text>
    </SectionCard>
  ),
};

export const Bordered: Story = {
  args: { title: "Ingredients", variant: "bordered" },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <Text variant="body">Outline-only section, no surface fill.</Text>
    </SectionCard>
  ),
};

export const Muted: Story = {
  args: { title: "Cook history", variant: "muted" },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <Text variant="body">Recessed section on the page-background tone.</Text>
    </SectionCard>
  ),
};

export const ElevatedVariant: Story = {
  args: { title: "Shopping list", variant: "elevated" },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <Text variant="body">Raised section via the variant prop.</Text>
    </SectionCard>
  ),
};

// Loading: the section's contents are rows that skeletonize
// from the SectionCard's LoadingScope — raw text children would
// stay readable under a skeleton title, which is not a loading
// state (Stephen on #551).
export const Loading: Story = {
  args: { title: "API access tokens", loading: true },
  render: (args) => (
    <SectionCard {...args} style={{ maxWidth: 480 }}>
      <ListItem title="ci-token" subtitle="Created Oct 2, 2026" onPress={() => { /* noop */ }} />
      <ListItem title="deploy-token" subtitle="Created Oct 19, 2026" onPress={() => { /* noop */ }} />
    </SectionCard>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
function LoadingOverlayStory() {
  return (
    <SkeletonOverlayFrame
      maxWidth={480}
      overlay={
        <SectionCard
                  title="API access tokens"
                  style={{ maxWidth: 480 }}
                  action={
                    <Button ghost size="sm">
                      Edit
                    </Button>
                  }
                  loading
                >
                  <ListItem title="ci-token" subtitle="Created Oct 2, 2026" onPress={() => { /* noop */ }} />
                  <ListItem title="deploy-token" subtitle="Created Oct 19, 2026" onPress={() => { /* noop */ }} />
                </SectionCard>
      }
    >
      <SectionCard
              title="API access tokens"
              style={{ maxWidth: 480 }}
              action={
                <Button ghost size="sm">
                  Edit
                </Button>
              }
            >
              <ListItem title="ci-token" subtitle="Created Oct 2, 2026" onPress={() => { /* noop */ }} />
              <ListItem title="deploy-token" subtitle="Created Oct 19, 2026" onPress={() => { /* noop */ }} />
            </SectionCard>
    </SkeletonOverlayFrame>
  );
}

export const LoadingOverlay: Story = {
  render: () => <LoadingOverlayStory />,
};
