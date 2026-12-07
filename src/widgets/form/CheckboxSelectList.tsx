import { View } from "tamagui";
import { useId } from "react";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { BoxSkeleton } from "../feedback/BoxSkeleton.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { LoadingScope, useLoadingScope } from "../../contexts/LoadingScope.js";
import { TextSkeleton } from "../feedback/TextSkeleton.js";
import { useVoice } from "../../voice/index.js";

import { CheckboxField } from "./CheckboxField.js";
import { FieldError } from "./FieldError.js";

type CheckboxSelectItem = {
  id: string;
  label: string;
};

export type CheckboxSelectListProps = {
  /** The selectable options, each an id plus its label text. */
  items: CheckboxSelectItem[];
  /** Ids of the selected items (the multi-select convention: a plain array). */
  selectedIds: string[];
  /** Called with the id of the item whose checkbox was toggled. */
  onToggle: (id: string) => void;
  /** Disables every checkbox in the list; selections cannot change while it is set. */
  disabled?: boolean;
  /** Renders skeleton placeholder rows in place of the items while the list loads. */
  loading?: boolean;
  /** Shown through EmptyState when there are no items. */
  emptyMessage?: string;
  /**
   * Validation error for the selection as a whole (#804):
   * rendered below the list through the shared FieldError (an
   * Alert); the list group carries `aria-invalid` /
   * `aria-describedby` pointing at it.
   */
  error?: string;
  /** Element id for the list group; its error wiring derives from it. */
  id?: string;
};

// The loading list's dummy rows (#278): exactly 3 placeholder
// rows for a list whose items are not known yet, from a frozen
// module-level constant with stable keys — never generated per
// render (the TagList convention). When the items ARE known,
// the skeleton renders one row per item instead: a fixed dummy
// count taller or shorter than the loaded list slides
// everything below the list off its loaded position (Stephen
// on #579). Each row mirrors a CheckboxField row's geometry
// exactly: the field's 24dp visual box is centered in a 44dp
// touch target, and its label starts after that target plus
// the row gap — so the box bone sits in a 44x44 slot (not at
// the row's left edge) and the label bone follows it. The row
// is inert: no checkbox, no toggle.
const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

/**
 * Multi-select list of labeled checkboxes with loading and empty states:
 * while `loading`, skeleton rows in the checkbox rows' geometry
 * — one per item when the items are known, or exactly 3 dummy
 * rows when they are not (the centered spinner this list used
 * before #278's skeleton conversion is gone — a list's loading
 * state mirrors the list); with no items, an EmptyState carrying
 * `emptyMessage`; otherwise one CheckboxField per item, checked
 * when its id is in `selectedIds`. Selection state is the
 * caller's — `onToggle` reports the toggled id and the caller
 * updates `selectedIds`. An enclosing composite's LoadingScope
 * can also put the list into its loading state.
 */
export function CheckboxSelectList({
  items,
  selectedIds,
  onToggle,
  disabled = false,
  loading = false,
  emptyMessage,
  error,
  id: idProp,
}: CheckboxSelectListProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;
  const voice = useVoice();
  const showSkeleton = useLoadingScope(loading);
  if (showSkeleton) {
    // One row per known item, keyed by the item's id; the
    // frozen dummy keys stand in only when the list is not
    // known yet.
    const rowKeys = items.length > 0 ? items.map((item) => item.id) : LOADING_ROW_KEYS;
    return (
      <Col {...platformAccessibilityProps({ accessibilityState: { busy: true } })}>
        <LoadingScope active>
          {rowKeys.map((key) => (
            <Row key={key} middle gap="m" minHeight={44}>
              <View width={44} height={44} alignItems="center" justifyContent="center">
                <BoxSkeleton width={24} height={24} />
              </View>
              <Col grow shrink>
                <TextSkeleton size="md" lines={1} />
              </Col>
            </Row>
          ))}
        </LoadingScope>
      </Col>
    );
  }
  if (items.length === 0) {
    return (
      <Col gap="xs">
        <EmptyState title={emptyMessage ?? voice.checkboxSelectList.emptyMessage} />
        {error ? <FieldError error={error} id={errorId} /> : null}
      </Col>
    );
  }
  const selected = new Set(selectedIds);
  return (
    <Col
      gap="xs"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      {items.map((item) => (
        <CheckboxField
          key={item.id}
          label={item.label}
          checked={selected.has(item.id)}
          onCheckedChange={() => {
            onToggle(item.id);
          }}
          disabled={disabled}
        />
      ))}
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
