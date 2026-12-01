import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { DetailRow } from "../../views/eciperay/DetailRow.js";
import { Col } from "../layout/Col.js";

import { ListItem } from "./ListItem.js";
import { Text } from "./Text.js";
import { WeekDayColumn, WeekDayColumns } from "./WeekDayColumn.js";

const meta: Meta<typeof WeekDayColumn> = {
  title: "Widgets/Data Display/WeekDayColumn",
  component: WeekDayColumn,
};

export default meta;
type Story = StoryObj<typeof WeekDayColumn>;

export const Default: Story = {
  render: () => (
    <YStack maxWidth={860}>
      <WeekDayColumns>
        <WeekDayColumn label="Monday" dateLabel="2026-10-19">
          <Col>
            <ListItem
              prefix="Meal · "
              title="Sunday Dinner leftovers"
              subtitle="Qty 1 · 3 recipes"
              onPress={() => { /* noop */ }}
            />
            <ListItem
              prefix="Recipe · "
              title="Test Recipe"
              subtitle="Qty 1 · 4 servings · 520 cal"
              onPress={() => { /* noop */ }}
            />
          </Col>
          <DetailRow label="Calories" value="1,850 cal" />
          <DetailRow label="Satiety" value="62" />
        </WeekDayColumn>
        <WeekDayColumn label="Tuesday" dateLabel="2026-10-20">
          <Text variant="hint">No entries</Text>
          <DetailRow label="Calories" value="0 cal" />
        </WeekDayColumn>
      </WeekDayColumns>
    </YStack>
  ),
};

const WEEK_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const FullWeek: Story = {
  // The fixed 7-column grid (#941): all seven days share one
  // no-wrap row at equal widths.
  render: () => (
    <YStack maxWidth={1200}>
      <WeekDayColumns>
        {WEEK_LABELS.map((label, index) => (
          <WeekDayColumn key={label} label={label} dateLabel={`2026-10-${19 + index}`}>
            <Text variant="hint">No entries</Text>
            <DetailRow label="Calories" value="0 cal" />
          </WeekDayColumn>
        ))}
      </WeekDayColumns>
    </YStack>
  ),
};

export const OverLimit: Story = {
  // A day over the DS-fixed entry limit (#941): the column
  // renders its visible entries plus the "+N more" line.
  render: () => (
    <YStack maxWidth={860}>
      <WeekDayColumns>
        <WeekDayColumn label="Monday" dateLabel="2026-10-19" moreCount={3}>
          <Col>
            <ListItem
              prefix="Meal · "
              title="Sunday Dinner leftovers"
              subtitle="Qty 1 · 3 recipes"
              onPress={() => { /* noop */ }}
            />
            <ListItem
              prefix="Recipe · "
              title="Test Recipe"
              subtitle="Qty 1 · 4 servings · 520 cal"
              onPress={() => { /* noop */ }}
            />
          </Col>
          <DetailRow label="Calories" value="1,850 cal" />
        </WeekDayColumn>
        <WeekDayColumn label="Tuesday" dateLabel="2026-10-20">
          <Text variant="hint">No entries</Text>
          <DetailRow label="Calories" value="0 cal" />
        </WeekDayColumn>
      </WeekDayColumns>
    </YStack>
  ),
};

export const DropTarget: Story = {
  // Droppable slots (#941): Tuesday is a drop target (dashed
  // outline) and Wednesday is the active target (highlighted).
  render: () => (
    <YStack maxWidth={860}>
      <WeekDayColumns>
        <WeekDayColumn label="Monday" dateLabel="2026-10-19">
          <Text variant="hint">No entries</Text>
          <DetailRow label="Calories" value="0 cal" />
        </WeekDayColumn>
        <WeekDayColumn label="Tuesday" dateLabel="2026-10-20" isDropTarget>
          <Text variant="hint">No entries</Text>
          <DetailRow label="Calories" value="0 cal" />
        </WeekDayColumn>
        <WeekDayColumn label="Wednesday" dateLabel="2026-10-21" isDropTarget isDropActive>
          <Text variant="hint">No entries</Text>
          <DetailRow label="Calories" value="0 cal" />
        </WeekDayColumn>
      </WeekDayColumns>
    </YStack>
  ),
};
