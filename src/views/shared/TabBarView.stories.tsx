import type { Meta, StoryObj } from "@storybook/react";

import { TabBarView, type TabBarViewTab } from "./TabBarView.js";
import { StoryFrame } from "./storyFrame.js";

const meta: Meta<typeof TabBarView> = {
  title: "Views/Shared/TabBarView",
  component: TabBarView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof TabBarView>;

/**
 * Stories for TabBarView (#933): the DS-owned bottom tab bar
 * AppShellPage renders from its `tabBar` data prop. The tab
 * set is Eciperay's app tab set (the ids the shared #880 map
 * knows), so every tab renders its DS-picked glyph; the
 * UnknownTab story pins the #880 default — an id the map
 * does not know renders label-only.
 */
const appTabs: TabBarViewTab[] = [
  { id: "home", label: "Home" },
  { id: "recipes", label: "Recipes" },
  { id: "meals", label: "Meals" },
  { id: "add", label: "Add" },
  { id: "profile", label: "Profile" },
];

export const Default: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={appTabs}
        activeTabId="recipes"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};

export const NoActiveTab: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={appTabs}
        activeTabId={null}
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};

export const UnknownTab: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={[...appTabs, { id: "settings", label: "Settings" }]}
        activeTabId="settings"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};

export const LongLabels: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={[
          { id: "home", label: "Home" },
          { id: "shared", label: "Shared with me" },
          { id: "recipes", label: "My recipe collection" },
          { id: "profile", label: "Profile" },
        ]}
        activeTabId="shared"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};
