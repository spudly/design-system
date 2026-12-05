/**
 * Shared story scaffolding for the recipe-form page shells
 * (#979 tranche 2): EditRecipePage and EditVersionPage stories
 * both drive RecipeFormPage from the same fixture with the same
 * controlled field state. The common hook lives here; each
 * story file adds its own shell-specific props.
 */
import { useState } from "react";

import type { RecipeFormPageProps } from "../eciperay/RecipeFormPage.js";

import { recipeFormFixture } from "./fixtures/recipeFormFixture.js";

/** The controlled fixture field state both edit shells share. */
export function useRecipeFormStoryProps(): RecipeFormPageProps {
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
    submitLabel: "Save Changes",
    onSubmit: () => { /* noop */ },
  };
}
