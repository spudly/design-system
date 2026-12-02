import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures.js";
import { storyImageWide } from "../../storyFixtures.js";

import { ImportReviewPage } from "./ImportReviewPage.js";

const meta: Meta<typeof ImportReviewPage> = {
  title: "Pages/Eciperay/ImportReviewPage",
  component: ImportReviewPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof ImportReviewPage>;

/**
 * The preview is data (#684): hosts pass their parsed recipe's
 * preview content and the page renders RecipePreviewView in
 * the card. The fixture is the parsed stroganoff.
 */
const previewFixture = {
  title: "Creamy Mushroom Stroganoff",
  metaLabel: "Serves 4 · 35 minutes",
  ingredients: ["12 oz egg noodles", "1 lb mushrooms", "1 cup sour cream"],
};

/**
 * The provenance fixture (#957): the host owns the type list —
 * a plain type that needs no value, and the cookbook type,
 * whose value is the cookbook's name typed by hand.
 */
const provenanceOptionsFixture = [
  { id: "original", label: "Original recipe" },
  { id: "family", label: "Family recipe" },
  {
    id: "cookbook",
    label: "Cookbook",
    requiresValue: true,
    valueLabel: "Cookbook name",
  },
];

export const Ready: Story = {
  render: () => (
    <>
      <ImportReviewPage
        footer={eciperayFooterFixture}
        versionLabel="v1"
        preview={previewFixture}
        busy={false}
        acceptPending={false}
        editsPending={false}
        onAccept={() => { /* noop */ }}
        onStartEdits={() => { /* noop */ }}
      />
    </>
  ),
};

/**
 * The image-bearing render: hosts that parsed a photo of the dish
 * pass its URL (and the recipe title as the image's accessible
 * name), and the banner renders above the preview frame. This
 * story exists so the hero-banner re-check in the changeset and
 * the colocated ImportReviewPage.test.steps.md is performable — Ready passes no image.
 * The image itself is the inline fixture from storyFixtures.ts:
 * a remote URL raced the VR verify pass (issue #352), so story
 * images are never fetched over the network.
 */
/**
 * Provenance with no type selected yet (#957): the type
 * selection renders inside the review form, and no value
 * field shows until a type that requires one is picked.
 */
export const WithProvenance: Story = {
  render: () => (
    <>
      <ImportReviewPage
        footer={eciperayFooterFixture}
        versionLabel="v1"
        preview={previewFixture}
        provenanceOptions={provenanceOptionsFixture}
        provenanceValue=""
        onProvenanceTypeChange={() => { /* noop */ }}
        onProvenanceValueChange={() => { /* noop */ }}
        busy={false}
        acceptPending={false}
        editsPending={false}
        onAccept={() => { /* noop */ }}
        onStartEdits={() => { /* noop */ }}
      />
    </>
  ),
};

/**
 * A selected type that requires no value (#957): the
 * free-text value field stays hidden.
 */
export const WithProvenanceTypeNoValue: Story = {
  render: () => (
    <>
      <ImportReviewPage
        footer={eciperayFooterFixture}
        versionLabel="v1"
        preview={previewFixture}
        provenanceOptions={provenanceOptionsFixture}
        provenanceTypeId="family"
        provenanceValue=""
        onProvenanceTypeChange={() => { /* noop */ }}
        onProvenanceValueChange={() => { /* noop */ }}
        busy={false}
        acceptPending={false}
        editsPending={false}
        onAccept={() => { /* noop */ }}
        onStartEdits={() => { /* noop */ }}
      />
    </>
  ),
};

/**
 * The cookbook type selected (#957): its `requiresValue`
 * reveals the free-text value field, labeled by the option's
 * `valueLabel` ("Cookbook name").
 */
export const WithProvenanceCookbookValue: Story = {
  render: () => (
    <>
      <ImportReviewPage
        footer={eciperayFooterFixture}
        versionLabel="v1"
        preview={previewFixture}
        provenanceOptions={provenanceOptionsFixture}
        provenanceTypeId="cookbook"
        provenanceValue="The Joy of Cooking"
        onProvenanceTypeChange={() => { /* noop */ }}
        onProvenanceValueChange={() => { /* noop */ }}
        busy={false}
        acceptPending={false}
        editsPending={false}
        onAccept={() => { /* noop */ }}
        onStartEdits={() => { /* noop */ }}
      />
    </>
  ),
};

export const WithImage: Story = {
  render: () => (
    <>
      <ImportReviewPage
        footer={eciperayFooterFixture}
        versionLabel="v1"
        imageUrl={storyImageWide}
        imageAlt="Creamy Mushroom Stroganoff"
        preview={previewFixture}
        busy={false}
        acceptPending={false}
        editsPending={false}
        onAccept={() => { /* noop */ }}
        onStartEdits={() => { /* noop */ }}
      />
    </>
  ),
};
