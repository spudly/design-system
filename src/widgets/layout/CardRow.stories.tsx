import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { CardRow } from "./CardRow.js";
import { Row } from "./Row.js";
import { Col } from "./Col.js";

const meta: Meta<typeof CardRow> = {
  title: "Widgets/Layout & Structure/CardRow",
  component: CardRow,
};

export default meta;
type Story = StoryObj<typeof CardRow>;

// CardRow is a list row: it renders as one card among several, so
// the Default and Loading stories lay the cards out in a
// horizontal row — each card flexing to an equal share of a wide
// container — rather than stacking them vertically, which read
// as a CardStack duplicate (Stephen on #551). (CardRow itself
// accepts no flex prop, so each card sits in a flexing wrapper.)
// The loading story renders 3 skeleton cards, matching the count
// a loading list shows.
const rows = [
  {
    title: "Weeknight favorites",
    subtitle: "4 entries · Oct 19 – Oct 25 · 12,400 cal",
  },
  {
    title: "Slow Sundays",
    subtitle: "3 entries · Oct 26 – Nov 1 · 9,850 cal",
  },
  {
    title: "Holiday baking",
    subtitle: "6 entries · Nov 2 – Nov 8 · 15,200 cal",
  },
];

/**
 * Press readout: the "Row presses: N" line under the row of
 * cards counts row presses, so pointer and Enter/Space
 * activation are observable in Storybook.
 */
function DefaultDemo() {
  const [rowPresses, setRowPresses] = useState(0);
  return (
    <Col maxWidth={960} gap="m">
      <Row gap="m">
        {rows.map((row) => (
          <Col key={row.title} grow>
            <CardRow {...row} onPress={() => { setRowPresses((count) => count + 1); }} />
          </Col>
        ))}
      </Row>
      <Text>Row presses: {rowPresses}</Text>
    </Col>
  );
}

export const Default: Story = { render: () => <DefaultDemo /> };

/**
 * Separate readouts for the row press and the Delete action,
 * so a tester can confirm pressing Delete does not also
 * trigger the row's press.
 */
function WithActionDemo() {
  const [rowPresses, setRowPresses] = useState(0);
  const [actionPresses, setActionPresses] = useState(0);
  return (
    <Col maxWidth={430} gap="s">
      <CardRow
        title="Weeknight favorites"
        subtitle="4 entries · Oct 19 – Oct 25 · 12,400 cal"
        onPress={() => { setRowPresses((count) => count + 1); }}
        actionLabel="Delete"
        actionTone="danger"
        onActionPress={() => { setActionPresses((count) => count + 1); }}
      />
      <Text>Row presses: {rowPresses}</Text>
      <Text>Delete presses: {actionPresses}</Text>
    </Col>
  );
}

export const WithAction: Story = { render: () => <WithActionDemo /> };

export const TitleOnly: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <CardRow {...args} />
    </Col>
  ),
  args: {
    title: "Empty plan",
    onPress: () => { /* noop */ },
  },
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={960}>
      <Row gap="m">
        {rows.map((row) => (
          <Col key={row.title} grow>
            <CardRow {...row} onPress={() => { /* noop */ }} loading />
          </Col>
        ))}
      </Row>
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
function LoadingOverlayStory() {
  return (
    <SkeletonOverlayFrame
      maxWidth={960}
      overlay={
        <Row gap="m">
                  {rows.map((row) => (
                    <Col key={row.title} grow>
                      <CardRow
                        {...row}
                        onPress={() => { /* noop */ }}
                        actionLabel="Delete"
                        actionTone="danger"
                        onActionPress={() => { /* noop */ }}
                        loading
                      />
                    </Col>
                  ))}
                </Row>
      }
    >
      <Row gap="m">
              {rows.map((row) => (
                <Col key={row.title} grow>
                  <CardRow
                    {...row}
                    onPress={() => { /* noop */ }}
                    actionLabel="Delete"
                    actionTone="danger"
                    onActionPress={() => { /* noop */ }}
                  />
                </Col>
              ))}
            </Row>
    </SkeletonOverlayFrame>
  );
}

export const LoadingOverlay: Story = {
  render: () => <LoadingOverlayStory />,
};
