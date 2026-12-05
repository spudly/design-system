import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { ImportTextPage } from "./ImportTextPage.js";

const meta: Meta<typeof ImportTextPage> = {
  title: "Pages/Eciperay/ImportTextPage",
  component: ImportTextPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof ImportTextPage>;

export const Empty: Story = {
  render: () => (
    <>
      <ImportTextPage footer={eciperayFooterFixture} onSubmit={() => { /* noop */ }} />
    </>
  ),
};

export const Preloaded: Story = {
  render: () => (
    <>
      <ImportTextPage
        footer={eciperayFooterFixture}
        initialText={
          "Grandma's Tomato Soup\n\n2 cans crushed tomatoes\n1 yellow onion, diced\n2 cloves garlic, minced\n\nSoften the onion and garlic, add the tomatoes, and simmer 30 minutes."
        }
        onSubmit={() => { /* noop */ }}
      />
    </>
  ),
};

export const WithError: Story = {
  render: () => (
    <>
      <ImportTextPage
        footer={eciperayFooterFixture}
        error="We couldn't find a recipe in that text. Check it and try again."
        onSubmit={() => { /* noop */ }}
      />
    </>
  ),
};
