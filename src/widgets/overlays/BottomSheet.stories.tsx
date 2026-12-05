import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";

import { BottomSheet } from "./BottomSheet.js";

const meta: Meta<typeof BottomSheet> = {
  title: "Widgets/Overlays & Disclosure/BottomSheet",
  component: BottomSheet,
};

export default meta;
type Story = StoryObj<typeof BottomSheet>;

function BottomSheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <YStack>
      <Button
        onPress={() => {
          setOpen(true);
        }}
      >
        Open sheet
      </Button>
      <BottomSheet open={open} onOpenChange={setOpen} title="Servings & scale">
        <Text variant="body">The sheet&apos;s controls render here, stacked.</Text>
        <Button
          variant="secondary"
          size="sm"
          onPress={() => {
            setOpen(false);
          }}
        >
          Done
        </Button>
      </BottomSheet>
    </YStack>
  );
}

export const Default: Story = { render: () => <BottomSheetDemo /> };
