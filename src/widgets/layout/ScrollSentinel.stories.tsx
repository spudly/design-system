import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";

import { ScrollSentinel } from "./ScrollSentinel.js";
import { Col } from "./Col.js";

const meta: Meta<typeof ScrollSentinel> = {
  title: "Widgets/Layout & Structure/ScrollSentinel",
  component: ScrollSentinel,
};

export default meta;
type Story = StoryObj<typeof ScrollSentinel>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} gap="s">
      <Text>
        The scroll sentinel renders below this text as a 1px marker — it is intentionally invisible;
        a paginated list's observer logic reads its position to request the next page.
      </Text>
      <ScrollSentinel sentinelRef={{ current: null }} />
    </Col>
  ),
};
