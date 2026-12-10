import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";
import { Text } from "../../widgets/data/Text.js";
import type { AppTopBarNavItemKind } from "../../widgets/layout/AppTopBar.js";

import { NavIconView } from "./NavIconView.js";
import { StoryFrame } from "./storyFrame.js";

const meta: Meta<typeof NavIconView> = {
  title: "Views/Shared/NavIconView",
  component: NavIconView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof NavIconView>;

const kinds: { kind: AppTopBarNavItemKind; label: string }[] = [
  { kind: "home", label: "Home" },
  { kind: "recipes", label: "Recipes" },
  { kind: "meals", label: "Meals" },
  { kind: "add", label: "Add" },
  { kind: "feedback", label: "Feedback" },
  { kind: "profile", label: "Profile" },
  { kind: "shared", label: "Shared" },
  { kind: "tags", label: "Tags" },
  { kind: "admin", label: "Admin" },
  { kind: "verses", label: "Verses" },
  { kind: "find", label: "Find" },
  { kind: "review", label: "Review" },
  { kind: "settings", label: "Settings" },
];

/**
 * Stories for NavIconView (#1093): the glyph each nav-item
 * kind renders with — the same set web's AppTopBar shows for
 * these kinds (#880), here rendered the way a react-navigation
 * host renders them inside its tabBarIcon slot: DS-chosen
 * glyph, host-supplied tint and size.
 */
export const AllKinds: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <Row wrap gap="l">
        {kinds.map(({ kind, label }) => (
          <Col key={kind} center middle gap="xs">
            <NavIconView kind={kind} size={24} color="#333333" />
            <Text>{label}</Text>
          </Col>
        ))}
      </Row>
    </StoryFrame>
  ),
};

/**
 * The tab-bar states a host's chrome drives: the active tab
 * carries the primary tint at the tab bar's icon size, the
 * inactive tabs the muted tint — the tint crosses as data,
 * the glyph stays the DS's choice.
 */
export const TabBarTints: Story = {
  render: () => (
    <StoryFrame variant="banner">
      <Row wrap gap="l">
        <Col center middle gap="xs">
          <NavIconView kind="recipes" size={24} color="#b4552d" />
          <Text>Recipes (active)</Text>
        </Col>
        <Col center middle gap="xs">
          <NavIconView kind="home" size={24} color="#8a8378" />
          <Text>Home</Text>
        </Col>
        <Col center middle gap="xs">
          <NavIconView kind="profile" size={24} color="#8a8378" />
          <Text>Profile</Text>
        </Col>
      </Row>
    </StoryFrame>
  ),
};
