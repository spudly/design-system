import type { Meta, StoryObj } from "@storybook/react";

import { mealsHubFixture } from "../shared/fixtures/mealsHubFixture.js";

import { MealsHubPlansSection } from "./MealsHubPlansSection.js";

const meta: Meta<typeof MealsHubPlansSection> = {
  title: "Pages/Eciperay/MealsHubPlansSection",
  component: MealsHubPlansSection,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof MealsHubPlansSection>;

const noop = () => {
  /* noop */
};

export const Default: Story = {
  args: {
    plans: mealsHubFixture.plans,
    loading: false,
    createPlanHref: "/meal-plans/new",
    onDeletePlan: noop,
  },
};

export const Empty: Story = {
  args: { plans: [], loading: false, createPlanHref: "/meal-plans/new", onDeletePlan: noop },
};

export const Loading: Story = {
  args: { plans: [], loading: true, createPlanHref: "/meal-plans/new", onDeletePlan: noop },
};
