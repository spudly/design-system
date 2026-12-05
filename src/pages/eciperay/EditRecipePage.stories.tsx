import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { useRecipeFormStoryProps } from "../shared/recipeFormStory.js";

import { EditRecipePage } from "./EditRecipePage.js";
import { RecipeFormPage, type RecipeFormPageProps } from "./RecipeFormPage.js";

/**
 * Stories for the real EditRecipePage shell (#124): the "Edit
 * Recipe" heading and container around RecipeFormPage, driven by
 * fixture props. The real screen always edits the active version,
 * so the story carries the form's content lock — the state the
 * screen actually renders. Theme pinned to Warm Harvest.
 */
const meta: Meta<typeof EditRecipePage> = {
  title: "Pages/Eciperay/EditRecipePage",
  component: EditRecipePage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof EditRecipePage>;

function useFormProps(): RecipeFormPageProps {
  return useRecipeFormStoryProps();
}

function Shell() {
  const formProps = useFormProps();
  // Footer ownership: the OUTER page owns the one footer in this
  // composition — the nested RecipeFormPage gets no footer prop,
  // so the composed screen renders exactly one footer (and one
  // contentinfo landmark). Hosts composing these pages follow
  // the same rule: supply the footer to the outer page only.
  return (
    <EditRecipePage footer={eciperayFooterFixture}>
      <RecipeFormPage {...formProps} contentLocked />
    </EditRecipePage>
  );
}

export const Default: Story = {
  render: () => (
    <>
      <Shell />
    </>
  ),
};
