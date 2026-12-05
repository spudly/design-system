import { useVoice } from "../../voice/index.js";

import { LabeledListSection } from "./LabeledListSection.js";
import {
  RecipeTipRowView,
  type RecipeTipMoveDirection,
  type RecipeTipRow,
} from "./RecipeTipRowView.js";

export type RecipeTipsEditorViewProps = {
  /** Section label. Defaults to the voice object's recipeTipsEditorView label (#539). */
  label?: string;
  /** The rows, in display order. */
  rows: RecipeTipRow[];
  /** Shown when the list is empty. Defaults to the voice object's recipeTipsEditorView empty message (#539). */
  emptyMessage?: string;
  /** The add action's label. Defaults to the voice object's recipeTipsEditorView add label (#539). */
  addLabel?: string;
  /** Add intent: the host appends its own empty row (it owns
   * row keys). Renders the add action — in the label row,
   * where the hosts put it — only when provided. */
  onAdd?: () => void;
  /** Text-change intent from a row: its key and the new text. */
  onTextChange?: (rowKey: string, value: string) => void;
  /** Move intent from a row: its key and the direction. The
   * host reorders its own list; the new order crosses back
   * as a new `rows` array. */
  onMove?: (rowKey: string, direction: RecipeTipMoveDirection) => void;
  /** Remove intent from a row: its key. */
  onRemove?: (rowKey: string) => void;
};

/**
 * RecipeTipsEditorView (#1056): the recipe form's tips-editor
 * surface — the labeled section, the add action in its label
 * row, the empty state, and one RecipeTipRowView per tip —
 * exported from the package root as a named exception of the
 * #671 / #876 / #982 / #983 kind, so eciperay's RecipeForm
 * mounts the editor from @spudly/ui instead of rendering the
 * section host-side with Tamagui: the host file notes "the DS
 * form page has no tips slot," and RecipeFormPage's contract
 * is unchanged by this surface.
 *
 * The editor is controlled and owns no state, on the recipe
 * form lists' contract: rows cross as view-models, edits and
 * removals report the row's key, an add is a bare intent (the
 * host mints the new row's key), and a move is an intent with
 * a direction — the host reorders its own list and feeds the
 * new order back in as a new `rows` array. Reordering is by
 * move actions, not drag, so no drag handle or drag library
 * enters this surface; the first row's move-up action and the
 * last row's move-down action render disabled.
 */
export function RecipeTipsEditorView({
  label: labelProp,
  rows,
  emptyMessage: emptyMessageProp,
  addLabel: addLabelProp,
  onAdd,
  onTextChange,
  onMove,
  onRemove,
}: RecipeTipsEditorViewProps) {
  const voice = useVoice();
  const label = labelProp ?? voice.recipeTipsEditorView.label;
  const emptyMessage = emptyMessageProp ?? voice.recipeTipsEditorView.emptyMessage;
  const addLabel = addLabelProp ?? voice.recipeTipsEditorView.addLabel;
  return (
    <LabeledListSection
      label={label}
      addLabel={addLabel}
      addAccessibilityLabel={voice.recipeTipsEditorView.addTipLabel}
      emptyMessage={emptyMessage}
      isEmpty={rows.length === 0}
      {...(onAdd ? { onAdd } : {})}
    >
      {rows.map((row, index) => (
        <RecipeTipRowView
          key={row.key}
          row={row}
          index={index}
          canMoveUp={index > 0}
          canMoveDown={index < rows.length - 1}
          {...(onTextChange ? { onTextChange } : {})}
          {...(onMove ? { onMove } : {})}
          {...(onRemove ? { onRemove } : {})}
        />
      ))}
    </LabeledListSection>
  );
}

export { type RecipeTipMoveDirection, type RecipeTipRow } from "./RecipeTipRowView.js";
