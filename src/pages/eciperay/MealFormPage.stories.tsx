/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { mealFormFixture } from "../shared/fixtures/mealFormFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { formStoryOf, useServingsByRecipe } from "./mealFormStory.js";
import {
  MealFormPage,
  type MealFormPageIngredient,
  type MealFormPageProps,
  type MealFormPageRecipeOption,
} from "./MealFormPage.js";

/**
 * Stories for the real MealFormPage (#125): the meal form's
 * view layer, driven by fixture props with the selection and
 * servings state held by the story, as the app screen holds
 * it. Theme pinned to Warm Harvest; the frame matches the
 * other page stories (430×844) so Chromatic / Android VR
 * captures stay deterministic.
 *
 * The recipe picker is a search autocomplete (#383): the
 * story stands in for the host's server-side search by
 * filtering the fixture's recipe library by the search text
 * (the Default story opens mid-search, with the stuffed
 * peppers result ready to add over the two selected recipes).
 */
const meta: Meta<typeof MealFormPage> = {
  title: "Pages/Eciperay/MealFormPage",
  component: MealFormPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof MealFormPage>;

function useFormProps(overrides?: Partial<MealFormPageProps>): MealFormPageProps {
  const fixture = mealFormFixture;
  // A story's props are the form's INITIAL state, not a fixed
  // overlay: the stateful values (title, notes, search,
  // selection, servings) seed the hook's state, and the
  // returned props are driven by that state plus the derived
  // search — so a story that starts with no selection can
  // still accept a search and add its first recipe. Only the
  // stateless props (error, isSearching, isSaving, a caller's
  // onSubmit) ride in `restOverrides`, spread first so the
  // state-driven fields below always win.
  const {
    title: initialTitle,
    notes: initialNotes,
    searchText: initialSearchText,
    selectedRecipes: initialSelectedRecipes,
    servingsByRecipeId: initialServingsByRecipeId,
    servingsToEatByRecipeId: initialServingsToEatByRecipeId,
    ingredients: initialIngredients,
    ...restOverrides
  } = overrides ?? {};
  const [title, setTitle] = useState(initialTitle ?? fixture.title);
  const [notes, setNotes] = useState(initialNotes ?? fixture.notes);
  const [searchText, setSearchText] = useState(initialSearchText ?? fixture.searchText);
  const [selectedRecipes, setSelectedRecipes] = useState<MealFormPageRecipeOption[]>(
    initialSelectedRecipes ?? fixture.selectedRecipes,
  );
  const servings = useServingsByRecipe(
    initialServingsByRecipeId ?? fixture.servingsByRecipeId,
    initialServingsToEatByRecipeId ?? fixture.servingsToEatByRecipeId,
  );
  const [ingredients, setIngredients] = useState<MealFormPageIngredient[]>(
    initialIngredients ?? [],
  );
  // Added-entry ids come from a monotonic counter, never from
  // the list length: a length-derived id is reused after a
  // removal, and two entries would share a key and an id.
  const nextIngredientId = useRef((initialIngredients ?? []).length + 1);
  const query = searchText.trim().toLowerCase();
  const searchResults = query
    ? fixture.recipeOptions.filter((recipe) => recipe.label.toLowerCase().includes(query))
    : [];
  return {
    ...restOverrides,
    title,
    onTitleChange: setTitle,
    notes,
    onNotesChange: setNotes,
    searchText,
    onSearchTextChange: setSearchText,
    searchResults,
    selectedRecipes,
    servingsByRecipeId: servings.servingsByRecipeId,
    servingsToEatByRecipeId: servings.servingsToEatByRecipeId,
    onSelectRecipe: (recipeId) => {
      const recipe = fixture.recipeOptions.find((option) => option.id === recipeId);
      if (recipe) {
        setSelectedRecipes((current) =>
          current.some((option) => option.id === recipeId) ? current : [...current, recipe],
        );
      }
    },
    onRemoveRecipe: (recipeId) => {
      setSelectedRecipes((current) => current.filter((option) => option.id !== recipeId));
    },
    onServingsChange: servings.onServingsChange,
    onServingsToEatChange: servings.onServingsToEatChange,
    // Direct ingredients (#440): the section renders only for
    // stories that opt in by passing initial ingredients — the
    // harness wires the callbacks only then, mirroring a host
    // that has adopted the section.
    ...(initialIngredients
      ? {
          ingredients,
          onAddIngredient: () => {
            setIngredients((current) => [
              ...current,
              {
                id: `ing-new-${nextIngredientId.current++}`,
                name: "",
                quantity: "",
                unit: "",
                servings: "",
                servingsToEat: "",
              },
            ]);
          },
          onRemoveIngredient: (ingredientId: string) => {
            setIngredients((current) => current.filter((entry) => entry.id !== ingredientId));
          },
          onIngredientChange: (ingredientId: string, patch: Partial<MealFormPageIngredient>) => {
            setIngredients((current) =>
              current.map((entry) => (entry.id === ingredientId ? { ...entry, ...patch } : entry)),
            );
          },
        }
      : {}),
    onSubmit:
      restOverrides.onSubmit ??
      (() => {
        /* noop */
      }),
  };
}

function Form(props: Partial<MealFormPageProps>) {
  const formProps = useFormProps(props);
  return <MealFormPage footer={eciperayFooterFixture} {...formProps} />;
}

/** One story from form props (#979 tranche 4): every story below is the same Form render with different props. */
function formStory(props: Partial<MealFormPageProps> = {}): Story {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- formStoryOf is generic over the form's props, not the page's Story type; the assertion bridges the two StoryObj instantiations
  return formStoryOf(Form, props) as Story;
}

export const Default: Story = formStory();

export const NoSelection: Story = formStory({
  selectedRecipes: [],
  servingsByRecipeId: {},
  servingsToEatByRecipeId: {},
  searchText: "",
  searchResults: [],
});

/** The loading state (#874): the form's at-rest shape as
 * bones — heading, the title field's stack, the notes box,
 * the recipe picker's box, and the submit button's box —
 * while the meal the form edits is still resolving. */
export const Loading: Story = formStory({ loading: true });

export const WithDirectIngredients: Story = formStory({
  selectedRecipes: [],
  servingsByRecipeId: {},
  servingsToEatByRecipeId: {},
  searchText: "",
  searchResults: [],
  ingredients: mealFormFixture.ingredients,
});

export const SaveError: Story = formStory({ error: "Could not save the meal. Try again." });
