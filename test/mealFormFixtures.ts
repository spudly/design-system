/**
 * Shared SSR props for the meal form pages (#979 tranche 4).
 *
 * AutocompletePicker's page tests and the meal-plan date-field
 * tests each carried the MealFormPage / MealPlanFormPage props
 * literals — one selected recipe/entry and no search results,
 * the separation #383 requires. The literals live here once;
 * each suite keeps its own assertions.
 */
const noop = () => null;

/** MealFormPage SSR props: one selected recipe, no results. */
export function mealFormSsrProps() {
  return {
    title: "Dinner",
    onTitleChange: noop,
    notes: "",
    onNotesChange: noop,
    searchText: "",
    onSearchTextChange: noop,
    searchResults: [],
    selectedRecipes: [
      {
        id: "solo",
        label: "Solo Recipe",
        servings: 4,
      },
    ],
    servingsByRecipeId: {},
    onSelectRecipe: noop,
    onRemoveRecipe: noop,
    onServingsChange: noop,
    onSubmit: noop,
  };
}

function mealPlanSelectionProps() {
  return {
    selectedEntries: [
      {
        key: "recipe:solo",
        kind: "recipe",
        title: "Solo Recipe",
        recipeId: "solo",
        servings: 4,
      },
    ],
    quantityByKey: {},
    servingsByRecipeId: {},
    onSelectEntry: noop,
    onRemoveEntry: noop,
    onQuantityChange: noop,
    onRecipeServingsChange: noop,
    onSubmit: noop,
  };
}

/** MealPlanFormPage SSR props: one selected entry, no results. */
export function mealPlanFormSsrProps() {
  return {
    title: "Plan",
    onTitleChange: noop,
    notes: "",
    onNotesChange: noop,
    startsOn: "2026-11-02",
    onStartsOnChange: noop,
    endsOn: "2026-11-09",
    onEndsOnChange: noop,
    searchText: "",
    onSearchTextChange: noop,
    searchResults: [],
    ...mealPlanSelectionProps(),
  };
}

/** MealPlanFormPage props with no selected entries (date-field suite). */
export function mealPlanFormProps() {
  return { ...mealPlanFormSsrProps(), selectedEntries: [] };
}
