import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { Tabs } from "./Tabs.js";

const meta: Meta<typeof Tabs> = {
  title: "Widgets/Actions & Navigation/Tabs",
  component: Tabs,
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const recipeTabs = [
  { value: "overview", label: "Overview" },
  { value: "ingredients", label: "Ingredients" },
  { value: "instructions", label: "Instructions" },
];

const studyTabs = [
  { value: "verses", label: "My verses" },
  { value: "search", label: "Search" },
  { value: "review", label: "Review" },
  { value: "settings", label: "Settings" },
];

function TabsDemo({ tabs }: { tabs: { value: string; label: string }[] }) {
  const [value, setValue] = useState(tabs[0]?.value ?? "");
  return (
    <Col gap="l">
      <Tabs tabs={tabs} value={value} onValueChange={setValue} />
      <Text variant="hint">Selected: {value}</Text>
    </Col>
  );
}

export const RecipeDetail: Story = { render: () => <TabsDemo tabs={recipeTabs} /> };

export const AppNavigation: Story = { render: () => <TabsDemo tabs={studyTabs} /> };

/**
 * Badged tabs (#1310): a button-variant tab carrying
 * `badge` renders the DS Badge pill with the formatted
 * count overlaid on its glyph's top-right corner;
 * badgeless tabs render unchanged.
 */
const badgedTabs: { value: string; label: string; badge?: string }[] = [
  { value: "verses", label: "My verses" },
  { value: "search", label: "Search" },
  { value: "review", label: "Review", badge: "5" },
  { value: "settings", label: "Settings" },
];

export const WithBadges: Story = { render: () => <TabsDemo tabs={badgedTabs} /> };

const studyLinkTabs = [
  { value: "verses", label: "My verses", href: "/verses" },
  { value: "search", label: "Search", href: "/search" },
  { value: "review", label: "Review", href: "/review" },
  { value: "settings", label: "Settings", href: "/settings" },
];

export const LinkNavigation: Story = {
  render: () => (
    <Col gap="l">
      <Tabs variant="link" tabs={studyLinkTabs} value="search" />
      <Text variant="hint">Current page: Search</Text>
    </Col>
  ),
};
