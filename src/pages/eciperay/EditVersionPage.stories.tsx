import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { recipeFormFixture, eciperayFooterFixture } from "../shared/fixtures.js";

import { EditVersionPage } from "./EditVersionPage.js";
import { RecipeFormPage, type RecipeFormPageProps } from "./RecipeFormPage.js";

const noop = () => { /* noop */ };

/**
 * Stories for the real EditVersionPage shell (#124): the
 * "Edit Draft (vN)" heading, the imported-draft banner, and the
 * change summary around RecipeFormPage, plus the not-editable
 * state. Driven by fixture props; the Default story carries the
 * version-diff presentation a draft edit actually shows. Theme
 * pinned to Warm Harvest.
 */
const meta: Meta<typeof EditVersionPage> = {
  title: "Pages/Eciperay/EditVersionPage",
  component: EditVersionPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof EditVersionPage>;

function useFormProps(): RecipeFormPageProps {
  const fixture = recipeFormFixture;
  const [title, setTitle] = useState(fixture.title);
  const [description, setDescription] = useState(fixture.description);
  const [servings, setServings] = useState(fixture.servings);
  const [prepTimeMin, setPrepTimeMin] = useState(fixture.prepTimeMin);
  const [cookTimeMin, setCookTimeMin] = useState(fixture.cookTimeMin);
  const [sourceUrl, setSourceUrl] = useState(fixture.sourceUrl);
  const [tagIds, setTagIds] = useState<string[]>(fixture.tagIds);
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
    changedFields: ["title"],
    revertLabels: { title: "Creamy Tuscan Garlic Chicken (original)" },
    onRevertField: noop,
    submitLabel: "Save Draft",
    onSubmit: noop,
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
    <EditVersionPage
      footer={eciperayFooterFixture}
      versionNumber={2}
      changeSummary="Reduced sugar and added citrus."
      showImportBanner
      parentVersionNumber={1}
    >
      <RecipeFormPage {...formProps} />
    </EditVersionPage>
  );
}

function ShellWithEditName() {
  const formProps = useFormProps();
  const [editName, setEditName] = useState("");
  return (
    <EditVersionPage
      footer={eciperayFooterFixture}
      versionNumber={2}
      changeSummary="Reduced sugar and added citrus."
      editName={editName}
      onEditNameChange={setEditName}
    >
      <RecipeFormPage {...formProps} />
    </EditVersionPage>
  );
}

export const WithEditName: Story = {
  render: () => (
    <>
      <ShellWithEditName />
    </>
  ),
};

export const Default: Story = {
  render: () => (
    <>
      <Shell />
    </>
  ),
};

export const NotEditable: Story = {
  render: () => (
    <>
      <EditVersionPage
        footer={eciperayFooterFixture}
        versionNumber={1}
        notEditable
        backHref="/recipes/1"
      />
    </>
  ),
};
