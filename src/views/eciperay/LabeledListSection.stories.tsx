import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../../widgets/data/Text.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { LabeledListSection } from "./LabeledListSection.js";

const meta: Meta<typeof LabeledListSection> = {
  title: "Views/Eciperay/LabeledListSection",
  component: LabeledListSection,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof LabeledListSection>;

const noop = () => {
  /* noop */
};

export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <LabeledListSection
        label="Ingredients"
        addLabel="+ Add"
        addAccessibilityLabel="Add ingredient"
        onAdd={noop}
        emptyMessage="No ingredients yet"
        isEmpty={false}
      >
        <Text>1 1/2 lb Chicken breasts</Text>
        <Text>4 Garlic cloves</Text>
        <Text>1 cup Heavy cream</Text>
      </LabeledListSection>
    </StoryFrame>
  ),
};

export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <LabeledListSection
        label="Ingredients"
        addLabel="+ Add"
        addAccessibilityLabel="Add ingredient"
        onAdd={noop}
        emptyMessage="No ingredients yet"
        isEmpty
      />
    </StoryFrame>
  ),
};

/** The #1081 secondary add action (add heading) renders beside the primary add action. */
export const WithSecondaryAdd: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <LabeledListSection
        label="Instructions"
        addLabel="+ Add"
        addAccessibilityLabel="Add instruction"
        onAdd={noop}
        secondaryAddLabel="+ Add heading"
        secondaryAddAccessibilityLabel="Add instruction heading"
        onSecondaryAdd={noop}
        emptyMessage="No instructions yet"
        isEmpty={false}
      >
        <Text>Sear the chicken</Text>
        <Text>Build the sauce</Text>
      </LabeledListSection>
    </StoryFrame>
  ),
};

/** No add intents: the label row renders with no actions. */
export const WithoutActions: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <LabeledListSection
        label="Ingredients"
        addLabel="+ Add"
        addAccessibilityLabel="Add ingredient"
        emptyMessage="No ingredients yet"
        isEmpty={false}
      >
        <Text>1 1/2 lb Chicken breasts</Text>
      </LabeledListSection>
    </StoryFrame>
  ),
};
