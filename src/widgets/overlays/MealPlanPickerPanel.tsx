/* eslint-disable max-lines -- single cohesive overlay component (picker panel, option rows, and move trigger in one definition); splitting it would scatter one component across files (#902 T4) */
import { Col } from "../layout/Col.js";
import { Row } from "../layout/Row.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";
import { SearchField } from "../form/SearchField.js";

/**
 * One option row in the picker panel, host-composed.
 *
 * @public — part of the panel's public props surface, re-exported
 * from its per-component subpath
 * (@spudly/ui/widgets/overlays/MealPlanPickerPanel), so knip
 * cannot trace its consumers through the package surface.
 */
export type MealPlanPickerOption = {
  /** Stable id of the option — selection reports the whole
   * option, and `selectedValue` matches against this id. */
  id: string;
  /** The option's visible label (e.g. a meal or recipe title,
   * or a day name in the move picker's second step). */
  label: string;
  /**
   * Optional lead-in rendered in the row's title line before
   * the label (e.g. "Meal · " / "Recipe · " in the entry
   * picker), pre-composed by the host.
   */
  prefix?: string;
  /**
   * Optional suffix rendered in the row's title line after
   * the label (e.g. " (current day)" in the move picker),
   * pre-composed by the host.
   */
  suffix?: string;
  /**
   * Optional detail rendered after the label on the same
   * line (e.g. an entry's current day, " · Friday"),
   * pre-composed by the host.
   */
  detail?: string;
  /** A disabled option: it does not activate, is not
   * focusable, and is marked disabled for assistive
   * technology (e.g. the entry's current day in the move
   * picker). */
  disabled?: boolean;
  /**
   * Accessible name of the option's row, when the visible
   * text alone does not name the action (e.g. "Add Grilled
   * chicken" for a row showing "Meal · Grilled chicken", or
   * "Move Grilled chicken to Friday"). Host-supplied;
   * defaults to the composed visible text (prefix + label +
   * suffix + detail).
   */
  accessibilityLabel?: string;
};

export type MealPlanPickerPanelProps = {
  /**
   * Whether the panel is shown. Visibility is host-controlled:
   * the host mounts the panel with `open` set from its own
   * state (e.g. an open picker request) and clears it on
   * select or close. Defaults to true, so a host that mounts
   * the panel only while it should show can omit it.
   */
  open?: boolean;
  /** The panel's heading (e.g. "Add a meal to Friday", or
   * "Move to day…" / "Move “Grilled chicken” to…"). Host-owned
   * copy. */
  title: string;
  /** The options to list, in the host's order. */
  options: MealPlanPickerOption[];
  /**
   * The id of the currently selected option, when the host
   * tracks one: its row renders in the selected treatment
   * and reports the selected state to assistive technology.
   */
  selectedValue?: string;
  /** Fires with the option the user picked. The host performs
   * the add / move and closes the panel. */
  onSelect: (option: MealPlanPickerOption) => void;
  /** Fires when the close control is pressed. */
  onClose: () => void;
  /** Visible label of the close control. Defaults to
   * "Cancel" (the host panels' label). */
  closeLabel?: string;
  /**
   * Accessible name of the close control, when the visible
   * label alone does not name it (e.g. "Cancel adding" /
   * "Cancel moving"). Host-supplied; defaults to
   * `closeLabel`.
   */
  closeAccessibilityLabel?: string;
  /**
   * Message shown when there are no options to list and no
   * search is in flight (e.g. "No matches found.", "Type to
   * search recipes.", "No entries to move."). Host-owned
   * copy; when absent, an empty option list renders no
   * message.
   */
  emptyMessage?: string;
  /**
   * The search text, controlled by the host. The search field
   * renders only when both this and `onSearchChange` are
   * supplied (the entry picker); the move picker omits them
   * and renders no field.
   */
  searchText?: string;
  /** Reports every search-text change. The host runs the
   * search itself and feeds the outcome back through
   * `options` / `isSearching` — the panel never fetches. */
  onSearchChange?: (text: string) => void;
  /** The search field's placeholder (e.g. "Search meals…").
   * Host-owned copy. */
  searchPlaceholder?: string;
  /** Accessible name for the search field (e.g. "Search meals
   * to add"). Host-owned copy. */
  searchAccessibilityLabel?: string;
  /** A search is in flight: the searching label replaces the
   * option list (the previous options are stale for the new
   * text and must not be selectable). */
  isSearching?: boolean;
  /** Visible label shown while `isSearching`. Defaults to
   * "Searching…" (the host panels' label). */
  searchingLabel?: string;
};

export type MealPlanMoveTriggerProps = {
  /** Visible label of the trigger. Defaults to "Move to
   * day…" — the trigger label the meal-plan detail screen
   * renders. */
  label?: string;
  /** Fires when the trigger is pressed (the host opens its
   * move picker). */
  onPress: () => void;
  /**
   * Accessible name of the trigger, when the visible label
   * alone does not name it (e.g. "Move an entry to another
   * day"). Host-supplied; defaults to `label`.
   */
  accessibilityLabel?: string;
};

/**
 * MealPlanPickerPanel (design-system #986): the bottom-anchored
 * picker panel the meal-plan entry and move pickers compose —
 * the DS surface for the panels eciperay #811's hosts
 * (app + web MealPlanEntryPicker / MealPlanMovePicker) built
 * from raw Tamagui primitives, following the Snackbar
 * precedent (#969).
 *
 * One panel serves both pickers:
 * - The ENTRY picker passes the search props: a DS SearchField
 *   over the option rows. Its title, placeholder, and field
 *   label are host-composed from the picker request (add a
 *   meal / a recipe, to a day or into a meal).
 * - The MOVE picker omits the search props and lists options
 *   in two host-driven steps: the plan's entries first, then
 *   the plan's days for the chosen entry (the entry's current
 *   day arrives as a disabled option carrying its "(current
 *   day)" suffix). The two-step state is the host's — this
 *   panel holds none.
 *
 * Purely presentational. The host owns the lifecycle and all
 * state: visibility (`open`), the copy (title, search texts,
 * empty / searching messages, close label), the options, the
 * selection, and both callbacks. The DS owns the rendering
 * completely — panel treatment, row treatment, and control
 * styling live here in tokens, and the props are semantic
 * only: no styling props cross this boundary.
 *
 * Presentation follows the host panels' layout, in the
 * Snackbar's treatment: a floating panel anchored to the
 * bottom, inset one spacing step from the left, right, and
 * bottom edges, theme surface fill with a 1px border and the
 * md shadow, holding the title, the optional search field,
 * the option rows, and the close control in one column.
 *
 * Accessibility: each option row is a button-role pressable
 * whose accessible name is the host-supplied
 * `accessibilityLabel` (falling back to the composed visible
 * text); the selected option (the one whose id matches
 * `selectedValue`) reports the selected state; a disabled
 * option does not activate and is not focusable. Web rows
 * take the ListItem keyboard pattern (focusable, Enter /
 * Space activate). The close control is a DS Button carrying
 * its host-supplied accessible name.
 */
type MealPlanPickerOptionRowProps = {
  /** The option this row renders. */
  option: MealPlanPickerOption;
  /** Whether this row's option is the selected one. */
  selected: boolean;
  /** Fires with the option when the row is activated. */
  onSelect: (option: MealPlanPickerOption) => void;
};

function MealPlanPickerOptionRow({ option, selected, onSelect }: MealPlanPickerOptionRowProps) {
  const composedLabel = `${option.prefix ?? ""}${option.label}${option.suffix ?? ""}${
    option.detail ?? ""
  }`;
  // Web keyboard support for the row (the ListItem
  // pattern): a view carrying the button role is made
  // focusable and the button activation keys — Enter
  // and Space — invoke the same callback as a press.
  // A disabled row is not activatable at all: no
  // press, no focus, marked disabled.
  const handleKeyDown = (event: { key: string; preventDefault: () => void }) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(option);
    }
  };
  return (
    <Col
      py="s"
      {...(selected ? { backgroundColor: "$primarySubtle" } : {})}
      {...(option.disabled
        ? platformAccessibilityProps({
            accessibilityState: { disabled: true, selected },
          })
        : {
            ...platformAccessibilityProps({
              accessibilityRole: "button",
              accessibilityLabel: option.accessibilityLabel ?? composedLabel,
              accessibilityState: { selected },
            }),
            onPress: () => {
              onSelect(option);
            },
            tabIndex: 0,
            onKeyDown: handleKeyDown,
            cursor: "web:pointer",
          })}
    >
      <Text
        fontSize={tokens.typography.fontSize.md}
        fontWeight={
          selected ? tokens.typography.fontWeight.semibold : tokens.typography.fontWeight.medium
        }
      >
        {option.prefix}
        {option.label}
        {option.suffix}
        {option.detail}
      </Text>
    </Col>
  );
}

export function MealPlanPickerPanel({
  open = true,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
  closeLabel = "Cancel",
  closeAccessibilityLabel,
  emptyMessage,
  searchText,
  onSearchChange,
  searchPlaceholder,
  searchAccessibilityLabel,
  isSearching = false,
  searchingLabel = "Searching…",
}: MealPlanPickerPanelProps) {
  if (!open) {
    return null;
  }
  const showSearch = searchText !== undefined && onSearchChange !== undefined;
  const showEmpty = !isSearching && options.length === 0 && emptyMessage !== undefined;
  return (
    <Col
      name="MealPlanPickerPanel"
      position="absolute"
      zIndex={10}
      backgroundColor="$surface"
      borderWidth={1}
      borderColor="$borderColor"
      borderRadius="$radiusXl"
      p="l"
      gap="m"
      shadowColor={tokens.shadows.md.shadowColor}
      shadowOffset={tokens.shadows.md.shadowOffset}
      shadowOpacity={tokens.shadows.md.shadowOpacity}
      shadowRadius={tokens.shadows.md.shadowRadius}
      style={[
        {
          left: tokens.spacing[4],
          right: tokens.spacing[4],
          bottom: tokens.spacing[4],
        },
      ]}
    >
      <Text
        fontSize={tokens.typography.fontSize.lg}
        fontWeight={tokens.typography.fontWeight.semibold}
      >
        {title}
      </Text>
      {showSearch ? (
        <SearchField
          value={searchText}
          onChangeText={onSearchChange}
          placeholder={searchPlaceholder}
          aria-label={searchAccessibilityLabel}
          autoFocus
        />
      ) : null}
      {isSearching ? <Text>{searchingLabel}</Text> : null}
      {showEmpty ? <Text>{emptyMessage}</Text> : null}
      {isSearching
        ? null
        : options.map((option) => (
            <MealPlanPickerOptionRow
              key={option.id}
              option={option}
              selected={selectedValue !== undefined && option.id === selectedValue}
              onSelect={onSelect}
            />
          ))}
      <Row>
        <Button
          ghost
          size="sm"
          onPress={onClose}
          accessibilityLabel={closeAccessibilityLabel ?? closeLabel}
        >
          {closeLabel}
        </Button>
      </Row>
    </Col>
  );
}

/**
 * MealPlanMoveTrigger (design-system #986): the "Move to day…"
 * trigger the meal-plan detail screen renders to open the
 * move picker — the one piece of the move flow that lives
 * outside the panel itself, which the host screen composed
 * from a raw Tamagui Text inside a Pressable. It renders as a
 * DS ghost Button: it does not navigate (the host opens its
 * picker through `onPress`), so it is a button with a
 * callback, never a link. The label and accessible name are
 * host-overridable copy; both default to the screen's
 * existing rendering.
 */
export function MealPlanMoveTrigger({
  label = "Move to day…",
  onPress,
  accessibilityLabel,
}: MealPlanMoveTriggerProps) {
  return (
    <Button
      ghost
      size="sm"
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? "Move an entry to another day"}
    >
      {label}
    </Button>
  );
}
