import { ListItem } from "../../widgets/data/ListItem.js";
import { Text } from "../../widgets/data/Text.js";
import { SearchField } from "../../widgets/form/SearchField.js";
import { Col } from "../../widgets/layout/Col.js";
import { useVoice } from "../../voice/Voice.js";

/** One recipe the picker offers: the host's candidate (its own
 * and public recipes, self excluded — filtering stays host-side,
 * eciperay #1063). `detail` is a host-formatted line under the
 * title (e.g. "Makes 4 servings"). */
export type RecipeReferencePickerOption = {
  id: string;
  title: string;
  detail?: string;
};

export type RecipeReferencePickerViewProps = {
  /** The search text, controlled by the host, which filters
   * `options` by it and feeds the matches back in. */
  search: string;
  /** Called with the search text as the user edits it. */
  onSearchChange: (text: string) => void;
  /** The search field's placeholder. Defaults to the voice object's recipeReferencePickerView search placeholder (#539). */
  searchPlaceholder?: string;
  /** Accessible name for the search field. Defaults to the voice object's recipeReferencePickerView search label (#539). */
  searchAccessibilityLabel?: string;
  /** The candidate recipes to offer, in display order, already
   * filtered by the host for the current `search`. */
  options: RecipeReferencePickerOption[];
  /** Selection intent: called with the picked option's id. The
   * host appends its own reference row (it owns the row's key,
   * storage shape, and reference-servings default) and closes
   * or keeps the picker per its own flow. */
  onSelect: (optionId: string) => void;
  /** Shown when `options` is empty. Defaults to the voice object's recipeReferencePickerView empty message (#539). */
  emptyMessage?: string;
};

/**
 * RecipeReferencePickerView (#1234, for eciperay #1063): the
 * recipe form's component-reference picker surface — a search
 * field over the host's candidate recipes as pressable rows.
 * Following the page's view-model conventions (the
 * RecipeExportPickerView pattern): search text and options
 * cross as data props, selection crosses out as an intent
 * callback, and the view owns no state and fetches nothing —
 * the host keeps the candidate query, the filtering, and the
 * form state, and composes the reference row itself when the
 * intent fires. An empty option list renders the empty
 * message instead of blank space, so a search with no matches
 * and a library with no candidates never read as a broken
 * surface. Focus order is search first, then the options in
 * display order.
 */
export function RecipeReferencePickerView({
  search,
  onSearchChange,
  searchPlaceholder: searchPlaceholderProp,
  searchAccessibilityLabel: searchAccessibilityLabelProp,
  options,
  onSelect,
  emptyMessage: emptyMessageProp,
}: RecipeReferencePickerViewProps) {
  const voice = useVoice();
  const searchPlaceholder =
    searchPlaceholderProp ?? voice.recipeReferencePickerView.searchPlaceholder;
  const searchAccessibilityLabel =
    searchAccessibilityLabelProp ?? voice.recipeReferencePickerView.searchLabel;
  const emptyMessage = emptyMessageProp ?? voice.recipeReferencePickerView.emptyMessage;
  return (
    <Col gap="s">
      <SearchField
        value={search}
        onChangeText={onSearchChange}
        placeholder={searchPlaceholder}
        aria-label={searchAccessibilityLabel}
      />
      {options.length === 0 ? (
        <Text variant="muted">{emptyMessage}</Text>
      ) : (
        <Col>
          {options.map((option) => (
            <ListItem
              key={option.id}
              title={option.title}
              {...(option.detail === undefined ? {} : { subtitle: option.detail })}
              onPress={() => {
                onSelect(option.id);
              }}
            />
          ))}
        </Col>
      )}
    </Col>
  );
}
