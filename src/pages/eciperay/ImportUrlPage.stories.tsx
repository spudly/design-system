import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";

import { ImportUrlPage } from "./ImportUrlPage.js";

const meta: Meta<typeof ImportUrlPage> = {
  title: "Pages/Eciperay/ImportUrlPage",
  component: ImportUrlPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof ImportUrlPage>;

export const Filled: Story = {
  render: () => (
    <>
      <ImportUrlPage
        footer={eciperayFooterFixture}
        url="https://example.com/recipes/mushroom-stroganoff"
        onUrlChange={() => { /* noop */ }}
        onSubmit={() => { /* noop */ }}
      />
    </>
  ),
};

/**
 * Stateful: the URL field is editable and every submit (Import
 * button or Enter in the field) increments the counter under the
 * page, so the Enter-to-submit wiring is observable in Storybook
 * — clearing the field first shows Enter doing nothing.
 */
function InteractiveDemo() {
  const [url, setUrl] = useState("https://example.com/recipes/mushroom-stroganoff");
  const [submitted, setSubmitted] = useState(0);
  return (
    <Col>
      <ImportUrlPage
        footer={eciperayFooterFixture}
        url={url}
        onUrlChange={setUrl}
        onSubmit={() => {
          setSubmitted((current) => current + 1);
        }}
      />
      <Text>Submitted {submitted} times</Text>
    </Col>
  );
}

export const Interactive: Story = {
  render: () => (
    <>
      <InteractiveDemo />
    </>
  ),
};
