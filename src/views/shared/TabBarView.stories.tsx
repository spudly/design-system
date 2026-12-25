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
 * set is Eciperay's app tab set, each tab carrying its
 * nav-item `type` (#1079 — the host contract), so every tab
 * renders the DS web icon for its type; the UnknownTab story
 * pins the default — a tab with no type and an id the legacy
 * #880 map does not know renders label-only.
 */
const appTabs: TabBarViewTab[] = [
  { id: "home", type: "home", label: "Home" },
  { id: "recipes", type: "recipes", label: "Recipes" },
  { id: "meals", type: "meals", label: "Meals" },
  { id: "add", type: "add", label: "Add" },
  { id: "profile", type: "profile", label: "Profile" },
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
        tabs={[...appTabs, { id: "mystery", label: "Mystery" }]}
        activeTabId="mystery"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};

/**
 * The Emindray tab set (#1181): all four sections are typed,
 * so every tab renders its DS glyph — verses (book), find
 * (search glyph, under the non-colliding type name), review
 * (repeat), and settings (gear).
 */
export const EmindrayTabs: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={[
          { id: "verses", type: "verses", label: "My verses" },
          { id: "search", type: "find", label: "Search" },
          { id: "review", type: "review", label: "Review" },
          { id: "settings", type: "settings", label: "Settings" },
        ]}
        activeTabId="verses"
        onTabSelect={() => { /* noop */ }}
        label="Emindray sections"
      />
    </StoryFrame>
  ),
};

/**
 * Immersive presentation (#1181): no tab selected and the
 * bar suppressed — rendered through AppShellPage, which
 * shows the immersive content instead (see the AppShellPage
 * Immersive story); mounted directly, the bar renders
 * nothing.
 */
export const Immersive: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={appTabs}
        activeTabId={null}
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
        presentation="immersive"
        immersiveContent={<span>Immersive surface</span>}
      />
    </StoryFrame>
  ),
};

/**
 * Typed tabs whose ids are host route names, not type names
 * (#1079): the icon follows `type`, never `id` — this is the
 * migration shape for eciperay's Android shell (eciperay #887).
 */
export const TypedTabsWithRouteIds: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={[
          { id: "tabs/home", type: "home", label: "Home" },
          { id: "tabs/meal-plans", type: "meals", label: "Meal plans" },
          { id: "tabs/account", type: "profile", label: "Profile" },
        ]}
        activeTabId="tabs/meal-plans"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};

/**
 * Badged tabs (#1310): a tab carrying `badge` renders the
 * DS Badge pill with the host-formatted count on the tab
 * item — Recipes carries "3", Profile "12" — and badgeless
 * tabs render exactly as in Default.
 */
export const WithBadges: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <TabBarView
        tabs={[
          { id: "home", type: "home", label: "Home" },
          { id: "recipes", type: "recipes", label: "Recipes", badge: "3" },
          { id: "meals", type: "meals", label: "Meals" },
          { id: "add", type: "add", label: "Add" },
          { id: "profile", type: "profile", label: "Profile", badge: "12" },
        ]}
        activeTabId="recipes"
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
          { id: "shared", type: "shared", label: "Shared with me" },
          { id: "recipes", type: "recipes", label: "My recipe collection" },
          { id: "profile", label: "Profile" },
        ]}
        activeTabId="shared"
        onTabSelect={() => { /* noop */ }}
        label="Eciperay sections"
      />
    </StoryFrame>
  ),
};
