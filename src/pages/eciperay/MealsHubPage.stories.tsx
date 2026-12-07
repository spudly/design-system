/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { mealsHubFixture } from "../shared/fixtures/mealsHubFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { MealsHubPage, type MealsHubPageTab } from "./MealsHubPage.js";

/**
 * Stories for the real MealsHubPage (#125): the active tab
 * is held by the story, as the app screen holds it. The
 * plans-tab story renders the hub's pinned chrome over the
 * real MealPlansPage, the composition the app screen
 * renders. Theme pinned to Warm Harvest.
 */
const meta: Meta<typeof MealsHubPage> = {
  title: "Pages/Eciperay/MealsHubPage",
  component: MealsHubPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof MealsHubPage>;

function Hub({ initialTab }: { initialTab: MealsHubPageTab }) {
  const [activeTab, setActiveTab] = useState<MealsHubPageTab>(initialTab);
  return (
    <MealsHubPage
      footer={eciperayFooterFixture}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      meals={mealsHubFixture.meals}
      plans={mealsHubFixture.plans}
      loading={false}
      createMealHref="/meals/new"
      createPlanHref="/meal-plans/new"
      onDeleteMeal={() => { /* noop */ }}
      onDeletePlan={() => { /* noop */ }}
    />
  );
}

export const Default: Story = {
  render: () => (
    <>
      <Hub initialTab="meals" />
    </>
  ),
};

export const PlansTab: Story = {
  render: () => (
    <>
      <Hub initialTab="plans" />
    </>
  ),
};

// #705 regression coverage: a long plan list at narrow width (864 via the
// dsViewportWidth capture-default parameter, #754) —
// the footer must land below the last plan card, never mid-list.
const LONG_PLANS = Array.from({ length: 12 }, (_, i) => ({
  id: `long-plan-${i + 1}`,
  href: `/meal-plans/long-plan-${i + 1}`,
  title: `Meal plan ${i + 1}`,
  subtitle: "7 entries · 2026-11-02 – 2026-11-08",
}));

export const PlansTabLongListNarrow: Story = {
  parameters: { dsViewportWidth: 864 },
  render: () => (
    <MealsHubPage
      footer={eciperayFooterFixture}
      activeTab="plans"
      onSelectTab={() => { /* noop */ }}
      meals={mealsHubFixture.meals}
      plans={LONG_PLANS}
      loading={false}
      createMealHref="/meals/new"
      createPlanHref="/meal-plans/new"
      onDeleteMeal={() => { /* noop */ }}
      onDeletePlan={() => { /* noop */ }}
    />
  ),
};

export const PlansTabLongListNarrowLoading: Story = {
  parameters: { dsViewportWidth: 864 },
  render: () => (
    <MealsHubPage
      footer={eciperayFooterFixture}
      activeTab="plans"
      onSelectTab={() => { /* noop */ }}
      meals={mealsHubFixture.meals}
      plans={LONG_PLANS}
      loading
      createMealHref="/meals/new"
      createPlanHref="/meal-plans/new"
      onDeleteMeal={() => { /* noop */ }}
      onDeletePlan={() => { /* noop */ }}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <>
      <MealsHubPage
        footer={eciperayFooterFixture}
        activeTab="meals"
        onSelectTab={() => { /* noop */ }}
        meals={[]}
        plans={[]}
        loading={false}
        createMealHref="/meals/new"
        createPlanHref="/meal-plans/new"
        onDeleteMeal={() => { /* noop */ }}
        onDeletePlan={() => { /* noop */ }}
      />
    </>
  ),
};

export const Loading: Story = {
  render: () => (
    <>
      <MealsHubPage
        footer={eciperayFooterFixture}
        activeTab="meals"
        onSelectTab={() => { /* noop */ }}
        meals={[]}
        plans={[]}
        loading
        createMealHref="/meals/new"
        createPlanHref="/meal-plans/new"
        onDeleteMeal={() => { /* noop */ }}
        onDeletePlan={() => { /* noop */ }}
      />
    </>
  ),
};

function LoadingOverlayStory() {
  return (
    <SkeletonOverlayFrame
      width="100%"
      height="100%"
      overlay={
        <MealsHubPage
                  footer={eciperayFooterFixture}
                  activeTab="meals"
                  onSelectTab={() => { /* noop */ }}
                  meals={mealsHubFixture.meals}
                  plans={mealsHubFixture.plans}
                  loading
                  createMealHref="/meals/new"
                  createPlanHref="/meal-plans/new"
                  onDeleteMeal={() => { /* noop */ }}
                  onDeletePlan={() => { /* noop */ }}
                />
      }
    >
      <MealsHubPage
              footer={eciperayFooterFixture}
              activeTab="meals"
              onSelectTab={() => { /* noop */ }}
              meals={mealsHubFixture.meals}
              plans={mealsHubFixture.plans}
              loading={false}
              createMealHref="/meals/new"
              createPlanHref="/meal-plans/new"
              onDeleteMeal={() => { /* noop */ }}
              onDeletePlan={() => { /* noop */ }}
            />
    </SkeletonOverlayFrame>
  );
}

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => <LoadingOverlayStory />,
};
