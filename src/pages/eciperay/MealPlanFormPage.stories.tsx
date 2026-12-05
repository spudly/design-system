import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { mealPlanFormFixture } from "../shared/fixtures/mealPlanFormFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { formStoryOf, useServingsByRecipe } from "./mealFormStory.js";
import {
  MealPlanFormPage,
  type MealPlanFormPageEntryOption,
  type MealPlanFormPageProps,
} from "./MealPlanFormPage.js";

/**
 * Stories for the real MealPlanFormPage (#125): the meal plan
 * form's view layer, driven by fixture props with the
 * selection, quantity, and servings state held by the story,
 * as the app screen's edit-form hook holds it. Theme pinned
 * to Warm Harvest; the frame matches the other page stories
 * (430×844).
 *
 * The entry picker is a search autocomplete (#383): the
 * story stands in for the host's server-side search by
 * filtering the fixture's entry library by the search text
 * (the Default story opens mid-search, with the Taco Night
 * meal result ready to add over the two selected entries).
 */
const meta: Meta<typeof MealPlanFormPage> = {
  title: "Pages/Eciperay/MealPlanFormPage",
  component: MealPlanFormPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof MealPlanFormPage>;

// A story's props are the form's INITIAL state, not a fixed
// overlay: the stateful values (title, notes, dates, search,
// selection, quantities, servings) seed the hook's state, and
// the returned props are driven by that state plus the
// derived search — so a story that starts with no selection
// can still accept a search and add its first entry. Only
// the stateless props (error, isSearching, isSaving, a
// caller's onSubmit) ride in `restOverrides`, spread first
// so the state-driven fields below always win.
function splitFormOverrides(overrides?: Partial<MealPlanFormPageProps>) {
  const {
    title,
    notes,
    startsOn,
    endsOn,
    searchText,
    selectedEntries,
    quantityByKey,
    servingsByRecipeId,
    servingsToEatByRecipeId,
    dayByKey,
    ...restOverrides
  } = overrides ?? {};
  const initial = {
    title, notes, startsOn, endsOn, searchText, selectedEntries,
    quantityByKey, servingsByRecipeId, servingsToEatByRecipeId, dayByKey,
  };
  return { initial, restOverrides };
}

type FormInitial = ReturnType<typeof splitFormOverrides>["initial"];

function useFormState(initial: FormInitial) {
  const fixture = mealPlanFormFixture;
  const [title, setTitle] = useState(initial.title ?? fixture.title);
  const [notes, setNotes] = useState(initial.notes ?? fixture.notes);
  const [startsOn, setStartsOn] = useState(initial.startsOn ?? fixture.startsOn);
  const [endsOn, setEndsOn] = useState(initial.endsOn ?? fixture.endsOn);
  const [searchText, setSearchText] = useState(initial.searchText ?? fixture.searchText);
  const [selectedEntries, setSelectedEntries] = useState<MealPlanFormPageEntryOption[]>(initial.selectedEntries ?? fixture.selectedEntries);
  const [quantityByKey, setQuantityByKey] = useState<Record<string, number>>(initial.quantityByKey ?? fixture.quantityByKey);
  const servings = useServingsByRecipe(initial.servingsByRecipeId ?? fixture.servingsByRecipeId, initial.servingsToEatByRecipeId ?? fixture.servingsToEatByRecipeId);
  const [dayByKey, setDayByKey] = useState<Record<string, string>>(initial.dayByKey ?? fixture.dayByKey);
  return {
    title, setTitle, notes, setNotes, startsOn, setStartsOn, endsOn, setEndsOn,
    searchText, setSearchText, selectedEntries, setSelectedEntries,
    quantityByKey, setQuantityByKey, servings, dayByKey, setDayByKey,
  };
}

type FormState = ReturnType<typeof useFormState>;

function buildSearchResults(searchText: string) {
  const query = searchText.trim().toLowerCase();
  return query
    ? mealPlanFormFixture.entryOptions.filter((entry) => entry.title.toLowerCase().includes(query))
    : [];
}

function makeSelectEntryHandler(state: FormState) {
  return (key: string) => {
    const entry = mealPlanFormFixture.entryOptions.find((option) => option.key === key);
    if (entry) {
      state.setSelectedEntries((current) =>
        current.some((option) => option.key === key) ? current : [...current, entry],
      );
    }
  };
}

function makeRemoveEntryHandler(state: FormState) {
  return (key: string) => {
    state.setSelectedEntries((current) => current.filter((option) => option.key !== key));
  };
}

function makeQuantityChangeHandler(state: FormState) {
  return (key: string, quantity: number) => {
    state.setQuantityByKey((current) => ({ ...current, [key]: quantity }));
  };
}

function makeDayChangeHandler(state: FormState) {
  return (key: string, day: string) => {
    state.setDayByKey((current) => ({ ...current, [key]: day }));
  };
}

function assembleFormProps(args: {
  restOverrides: Partial<MealPlanFormPageProps>;
  state: FormState;
  searchResults: MealPlanFormPageEntryOption[];
}): MealPlanFormPageProps {
  const { restOverrides, state } = args;
  return {
    ...restOverrides,
    title: state.title, onTitleChange: state.setTitle,
    notes: state.notes, onNotesChange: state.setNotes,
    startsOn: state.startsOn, onStartsOnChange: state.setStartsOn,
    endsOn: state.endsOn, onEndsOnChange: state.setEndsOn,
    searchText: state.searchText, onSearchTextChange: state.setSearchText,
    searchResults: args.searchResults,
    selectedEntries: state.selectedEntries, quantityByKey: state.quantityByKey,
    servingsByRecipeId: state.servings.servingsByRecipeId, servingsToEatByRecipeId: state.servings.servingsToEatByRecipeId,
    dayByKey: state.dayByKey,
    onSelectEntry: makeSelectEntryHandler(state), onRemoveEntry: makeRemoveEntryHandler(state),
    onQuantityChange: makeQuantityChangeHandler(state), onDayChange: makeDayChangeHandler(state),
    onRecipeServingsChange: state.servings.onServingsChange,
    onRecipeServingsToEatChange: state.servings.onServingsToEatChange,
    onSubmit: restOverrides.onSubmit ?? (() => { /* noop */ }),
  };
}

function useFormProps(overrides?: Partial<MealPlanFormPageProps>): MealPlanFormPageProps {
  const { initial, restOverrides } = splitFormOverrides(overrides);
  const state = useFormState(initial);
  return assembleFormProps({
    restOverrides,
    state,
    searchResults: buildSearchResults(state.searchText),
  });
}

function Form(props: Partial<MealPlanFormPageProps>) {
  const formProps = useFormProps(props);
  return <MealPlanFormPage footer={eciperayFooterFixture} {...formProps} />;
}

/** One story from form props (#979 tranche 4): every story below is the same Form render with different props. */
function formStory(props: Partial<MealPlanFormPageProps> = {}): Story {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- formStoryOf is generic over the form's props, not the page's Story type; the assertion bridges the two StoryObj instantiations
  return formStoryOf(Form, props) as Story;
}

export const Default: Story = formStory();

export const NoSelection: Story = formStory({
  selectedEntries: [], quantityByKey: {}, servingsByRecipeId: {}, servingsToEatByRecipeId: {},
  dayByKey: {}, searchText: "", searchResults: [],
});

/** The loading state (#874): the form's at-rest shape as
 * bones — heading, field stacks, the notes box, the entry
 * picker's box, and the submit button's box — while the plan
 * the form edits is still resolving. */
export const Loading: Story = formStory({ loading: true });

export const DetailsOnly: Story = {
  // Details-only mode (eciperay #646, tranche 1): the host
  // omits every entry prop, so the form is title, notes, and
  // dates alone — the create flow's form, whose submit creates
  // an empty plan and lands on the view page to fill it. The
  // submit button is enabled with a title and no entries.
  render: () => (
    <MealPlanFormPage
      footer={eciperayFooterFixture}
      title="New plan"
      onTitleChange={() => { /* noop */ }}
      notes=""
      onNotesChange={() => { /* noop */ }}
      startsOn="2026-10-19"
      onStartsOnChange={() => { /* noop */ }}
      endsOn="2026-10-25"
      onEndsOnChange={() => { /* noop */ }}
      onSubmit={() => { /* noop */ }}
    />
  ),
};
