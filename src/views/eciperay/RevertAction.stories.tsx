import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";

import { RevertAction } from "./RevertAction.js";

const meta: Meta<typeof RevertAction> = {
  title: "Views/Eciperay/RevertAction",
  component: RevertAction,
};

export default meta;
type Story = StoryObj<typeof RevertAction>;

function RevertDemo() {
  const [count, setCount] = useState(0);
  return (
    <Col maxWidth={430} gap="s">
      <RevertAction
        label="Chicken, plain"
        onPress={() => {
          setCount((current) => current + 1);
        }}
      />
      <Text variant="hint">{`Reverted ${count} times`}</Text>
    </Col>
  );
}

export const Default: Story = { render: () => <RevertDemo /> };
