/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import type { Meta, StoryObj } from "@storybook/react";
import { View, YStack } from "tamagui";

import { Text } from "../data/Text.js";

import { Card } from "./Card.js";
import {
  MasonryGrid,
  type MasonryColumnCountOptions,
  type MasonryGridProps,
} from "./MasonryGrid.js";

const meta: Meta<typeof MasonryGrid> = {
  title: "Widgets/Layout & Structure/MasonryGrid",
  component: MasonryGrid,
  argTypes: {
    minColumnWidth: { control: { type: "number", min: 40, max: 400 } },
    minColumns: { control: { type: "number", min: 1, max: 6 } },
    maxColumns: { control: { type: "number", min: 1, max: 8 } },
    gap: { control: { type: "select" }, options: ["xs", "s", "m", "l", "xl", "xxl"] },
  },
};

export default meta;
type Story = StoryObj<typeof MasonryGrid>;

type DemoItem = {
  id: string;
  title: string;
  /** How many times the filler line repeats — the card's height. */
  lines: number;
};

const FILLER = "A masonry card whose height comes from its content. ";

function makeItems(lineCounts: number[]): DemoItem[] {
  return lineCounts.map((lines, index) => ({
    id: `card-${index + 1}`,
    title: `Card ${index + 1}`,
    lines,
  }));
}

/** Twelve cards of varied heights — the staggered-columns showcase. */
const VARIED = makeItems([3, 1, 5, 2, 4, 1, 3, 5, 2, 4, 1, 3]);

function renderDemoItem(item: DemoItem) {
  return (
    <Card>
      <Text fontWeight="600">{item.title}</Text>
      <Text>{FILLER.repeat(item.lines)}</Text>
    </Card>
  );
}

/**
 * The layout props a story's controls drive. Each story spreads
 * these onto the grid so the minColumnWidth / minColumns /
 * maxColumns / gap controls actually re-flow it; story-specific
 * props set after the spread (items, a column cap) always win.
 */
function layoutArgs(args: MasonryColumnCountOptions): Partial<MasonryGridProps<DemoItem>> {
  return {
    minColumnWidth: args.minColumnWidth,
    minColumns: args.minColumns,
    maxColumns: args.maxColumns,
    gap: args.gap,
  };
}

export const VariableHeights: Story = {
  render: (args) => (
    <MasonryGrid
      {...layoutArgs(args)}
      items={VARIED}
      renderItem={renderDemoItem}
      keyExtractor={(item: DemoItem) => item.id}
    />
  ),
};

export const Narrow: Story = {
  render: (args) => (
    <View width={300}>
      <MasonryGrid
        {...layoutArgs(args)}
        items={VARIED}
        renderItem={renderDemoItem}
        keyExtractor={(item: DemoItem) => item.id}
      />
    </View>
  ),
};

function gridStory(width: number, extra?: Partial<MasonryGridProps<DemoItem>>): Story {
  return {
    render: (args: MasonryColumnCountOptions) => (
      <View width={width}>
        <MasonryGrid
          {...layoutArgs(args)}
          items={VARIED}
          renderItem={renderDemoItem}
          keyExtractor={(item: DemoItem) => item.id}
          {...extra}
        />
      </View>
    ),
  };
}

export const TwoColumns: Story = gridStory(360);

export const Wide: Story = gridStory(760);

export const CappedColumns: Story = gridStory(760, { maxColumns: 2 });

export const FewItems: Story = gridStory(760, { items: makeItems([2, 4, 1]) });

export const Empty: Story = gridStory(760, { items: [] });

export const Loading: Story = gridStory(760, { loading: true });

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: (args) => (
    <YStack position="relative" width={760}>
      <MasonryGrid
        {...layoutArgs(args)}
        items={VARIED}
        renderItem={renderDemoItem}
        keyExtractor={(item: DemoItem) => item.id}
      />
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        <MasonryGrid
          {...layoutArgs(args)}
          items={VARIED}
          renderItem={renderDemoItem}
          keyExtractor={(item: DemoItem) => item.id}
          loading
        />
      </YStack>
    </YStack>
  ),
};
