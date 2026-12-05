import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { recipeFormFixture } from "../shared/fixtures/recipeFormFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { ManualEntryPage } from "./ManualEntryPage.js";
import { RecipeFormPage, type RecipeFormPageProps } from "./RecipeFormPage.js";

/**
 * Stories for the real ManualEntryPage shell (#124): the
 * "Manual Entry" heading and container around RecipeFormPage,
 * driven by fixture props — the create flow's starting state
 * (blank fields, the default serving count, no tags). Theme
 * pinned to Warm Harvest.
 */
const meta: Meta<typeof ManualEntryPage> = {
  title: "Pages/Eciperay/ManualEntryPage",
  component: ManualEntryPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof ManualEntryPage>;

function useFormProps(): RecipeFormPageProps {
  const fixture = recipeFormFixture;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [servings, setServings] = useState("4");
  const [prepTimeMin, setPrepTimeMin] = useState("");
  const [cookTimeMin, setCookTimeMin] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  return {
    title,
    onTitleChange: setTitle,
    description,
    onDescriptionChange: setDescription,
    servings,
    onServingsChange: setServings,
    prepTimeMin,
    onPrepTimeMinChange: setPrepTimeMin,
    cookTimeMin,
    onCookTimeMinChange: setCookTimeMin,
    sourceUrl,
    onSourceUrlChange: setSourceUrl,
    tagOptions: fixture.tagOptions,
    tagIds,
    onTagIdsChange: setTagIds,
    onGenerateDescription: () => { /* noop */ },
    submitLabel: "Create Recipe",
    onSubmit: () => { /* noop */ },
  };
}

function Shell() {
  const formProps = useFormProps();
  // Footer ownership: the OUTER page owns the one footer in this
  // composition — the nested RecipeFormPage gets no footer prop,
  // so the composed screen renders exactly one footer (and one
  // contentinfo landmark). Hosts composing these pages follow
  // the same rule: supply the footer to the outer page only.
  return (
    <ManualEntryPage footer={eciperayFooterFixture}>
      <RecipeFormPage {...formProps} />
    </ManualEntryPage>
  );
}

export const Default: Story = {
  render: () => (
    <>
      <Shell />
    </>
  ),
};
