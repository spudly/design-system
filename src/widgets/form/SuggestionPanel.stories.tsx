import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { SuggestionPanel } from "./SuggestionPanel.js";

const meta: Meta<typeof SuggestionPanel> = {
  title: "Widgets/Form/SuggestionPanel",
  component: SuggestionPanel,
};

export default meta;
type Story = StoryObj<typeof SuggestionPanel>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <SuggestionPanel
        title="Substitutions"
        entries={[
          {
            id: "jasmine rice",
            label: "jasmine rice",
            detail: "basmati rice, or cauliflower rice",
          },
          { id: "spinach", label: "spinach", detail: "kale, stems removed, or frozen spinach" },
        ]}
      />
    </Col>
  ),
};
