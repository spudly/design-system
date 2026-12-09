/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { adminDataQualityNavFixture } from "../shared/fixtures/adminDataQualityNavFixture.js";

import {
  AdminDataQualityPage,
  type AdminDataQualityRow,
} from "./AdminDataQualityPage.js";

const meta: Meta<typeof AdminDataQualityPage> = {
  title: "Pages/Eciperay/AdminDataQualityPage",
  component: AdminDataQualityPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminDataQualityPage>;

const sampleRows: AdminDataQualityRow[] = [
  {
    recipeId: "recipe-1",
    versionId: "version-1",
    title: "Weeknight Tomato Pasta",
    ownerEmail: "cook@example.com",
    visibility: "private",
    imageUrl: null,
    provenance: null,
    warnings: [
      {
        kind: "unmentioned-ingredient",
        ingredientName: "basil",
        editorHref: "/recipes/recipe-1/edit",
      },
    ],
    issues: ["no-image", "no-provenance", "unmentioned-ingredient"],
  },
  {
    recipeId: "recipe-2",
    versionId: "version-2",
    title: "Grandma's Cookbook Cake",
    ownerEmail: "baker@example.com",
    visibility: "private",
    imageUrl: "https://example.com/cake.jpg",
    provenance: { source: "import_cookbook_photo", detail: "Family Cookbook, p. 42" },
    warnings: [
      {
        kind: "missing-ingredient",
        ingredientName: "vanilla",
        stepNumber: 3,
        editorHref: "/recipes/recipe-2/edit",
      },
    ],
    issues: ["never-linked", "missing-ingredient"],
  },
  {
    recipeId: "recipe-3",
    versionId: "version-3",
    title: "Imported Noodle Soup",
    ownerEmail: "noodle@example.com",
    visibility: "unlisted",
    imageUrl: "https://example.com/soup.jpg",
    provenance: { source: "import_url", detail: "https://example.com/soup" },
    warnings: [{ kind: "collective-mention", term: "the vegetables", stepNumber: 2 }],
    issues: ["collective-mention"],
  },
];

const noopHandlers = {
  onGenerateImage: () => {
    /* noop */
  },
  onRunLinking: () => {
    /* noop */
  },
  onSetProvenance: () => {
    /* noop */
  },
  onReword: () => {
    /* noop */
  },
  onMakePublic: () => {
    /* noop */
  },
};

/**
 * The queue grouped by issue kind: the first row has no image
 * and no provenance (Generate image offered, Make public
 * disabled with the "Set provenance first" note, Reword
 * offered because the recipe is private), the second offers
 * Run linking and an editorial deep link, and the third is
 * unlisted with provenance set, so Make public is enabled
 * and Reword is not offered.
 */
export const WithRows: Story = {
  render: () => (
    <AdminDataQualityPage footer={eciperayFooterFixture} adminNav={adminDataQualityNavFixture} rows={sampleRows} {...noopHandlers} />
  ),
};

/** The provenance editor open on the first row, seeded for static captures. */
export const EditingProvenance: Story = {
  render: () => (
    <AdminDataQualityPage
      footer={eciperayFooterFixture}
      adminNav={adminDataQualityNavFixture}
      rows={sampleRows}
      initialEditingProvenanceRecipeId="recipe-1"
      {...noopHandlers}
    />
  ),
};

/** Every handler reports failure; the generate-image failure is seeded so the failure toast renders from the first frame, with no error alert at the top of the page. */
export const FailingActions: Story = {
  render: () => (
    <AdminDataQualityPage
      footer={eciperayFooterFixture}
      adminNav={adminDataQualityNavFixture}
      rows={sampleRows}
      initialFailedOperation="generateImage"
      onGenerateImage={() => false}
      onRunLinking={() => false}
      onSetProvenance={() => false}
      onReword={() => false}
      onMakePublic={() => false}
    />
  ),
};

/** A generate-image operation in flight on the first row: its button is disabled and shows a spinner in its icon slot, left of the unchanged "Generate image" label; every other action is unaffected (#1118). */
export const InFlight: Story = {
  render: () => (
    <AdminDataQualityPage
      footer={eciperayFooterFixture}
      adminNav={adminDataQualityNavFixture}
      rows={sampleRows}
      initialPendingOperation={{ recipeId: "recipe-1", operation: "generateImage" }}
      {...noopHandlers}
    />
  ),
};

/** A completed operation: the in-page toast naming it renders from the first frame, with no success alert at the top of the page (#1118). */
export const Succeeded: Story = {
  render: () => (
    <AdminDataQualityPage
      footer={eciperayFooterFixture}
      adminNav={adminDataQualityNavFixture}
      rows={sampleRows}
      initialToastOperation="generateImage"
      {...noopHandlers}
    />
  ),
};

const longProvenanceRows: AdminDataQualityRow[] = [
  {
    recipeId: "recipe-long-url",
    versionId: "version-long-url",
    title: "Black Pepper Beef",
    ownerEmail: "cook@example.com",
    visibility: "private",
    imageUrl: "https://example.com/beef.jpg",
    provenance: {
      source: "import_url",
      detail:
        "https://www.nytimes.com/2026/01/15/dining/black-pepper-beef-recipe.html?unlocked_article_code=1.abc.DEFGHIJKLmnop&qrstuv=wxyz1234567890&smid=url-share&tracking_parameter=very-long-unbroken-string-that-must-not-overflow-the-card",
    },
    warnings: [],
    issues: ["no-image"],
  },
  {
    recipeId: "recipe-short-url",
    versionId: "version-short-url",
    title: "Garden Salad",
    ownerEmail: "cook@example.com",
    visibility: "private",
    imageUrl: "https://example.com/salad.jpg",
    provenance: { source: "import_url", detail: "https://example.com/salad" },
    warnings: [],
    issues: ["no-image"],
  },
];

/** A row whose provenance is a long imported URL beside a short-provenance row: both headers must keep the same layout, with the long provenance line truncated to one line (#1127). */
export const LongProvenanceUrl: Story = {
  render: () => (
    <AdminDataQualityPage
      footer={eciperayFooterFixture}
      adminNav={adminDataQualityNavFixture}
      rows={longProvenanceRows}
      {...noopHandlers}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <AdminDataQualityPage footer={eciperayFooterFixture} adminNav={adminDataQualityNavFixture} rows={[]} loading {...noopHandlers} />
  ),
};

export const Empty: Story = {
  render: () => (
    <AdminDataQualityPage footer={eciperayFooterFixture} adminNav={adminDataQualityNavFixture} rows={[]} {...noopHandlers} />
  ),
};
