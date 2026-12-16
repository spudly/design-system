import type { ReactNode } from "react";

import { Col } from "../../widgets/layout/Col.js";
import { useVoice } from "../../voice/index.js";

import { DragHandleView } from "./DragHandleView.js";
import { LabeledListSection } from "./LabeledListSection.js";
import {
  RecipeReferencePickerView,
  type RecipeReferencePickerViewProps,
} from "./RecipeReferencePickerView.js";
import {
  RecipeIngredientRowView,
  type RecipeIngredientField,
  type RecipeIngredientRow,
} from "./RecipeIngredientRowView.js";

export type RecipeIngredientListViewProps = {
  /** Section label. Defaults to the voice object's recipeIngredientListView label (#539). */
  label?: string;
  /** The rows, in display order (the #124 view-models). */
  rows: RecipeIngredientRow[];
  /** Shown when the list is empty. Defaults to the voice object's recipeIngredientListView empty message (#539). */
  emptyMessage?: string;
  /** The add action's label. Defaults to the voice object's recipeIngredientListView add label (#539). */
  addLabel?: string;
  /** Add intent: the host appends its own empty row (it owns
   * row keys and shape defaults). Renders the add action —
   * in the label row, where the hosts put it — only when
   * provided. */
  onAdd?: () => void;
  /** The add-heading action's label. Defaults to the voice object's recipeIngredientListView add-heading label (#1081). */
  addHeadingLabel?: string;
  /** Add-heading intent (#1081): the host appends its own
   * heading row (kind "heading"). Renders the add-heading
   * action beside the add action in the label row, only
   * when provided. */
  onAddHeading?: () => void;
  /** The add-recipe-reference action's label. Defaults to the voice object's recipeIngredientListView add-recipe-reference label (#1234). */
  addRecipeReferenceLabel?: string;
  /** Add-recipe-reference intent (#1234, for eciperay #1063):
   * the host opens its picker surface (see `referencePicker`
   * below). Renders the add-recipe-reference action beside
   * the add-heading action in the label row, only when
   * provided. The host appends the reference row itself when
   * the picker's selection intent fires — this action mints
   * nothing. */
  onAddRecipeReference?: () => void;
  /** The component-reference picker surface as data (#1234):
   * while the host's picker flow is open, it passes the
   * picker's contract here (search text, candidate options,
   * and the selection intent) and the list renders
   * RecipeReferencePickerView below the rows. Presence is the
   * open state — pass null (or omit it) when no picker is
   * open. The host keeps the candidates, the filtering, and
   * the form state. */
  referencePicker?: RecipeReferencePickerViewProps | null;
  /** Field-change intent from a row: its key, the field, and
   * the new text. */
  onFieldChange?: (rowKey: string, field: RecipeIngredientField, value: string) => void;
  /** Remove intent from a row: its key. */
  onRemove?: (rowKey: string) => void;
  /**
   * Wraps the DS-rendered drag grip for a row in the host's
   * drag activator (#926; Stephen's 2026-11-26 boundary on
   * #878, decided 2026-11-30: the DS owns the handle visual
   * — the DragHandleView grip — and hosts keep drag behavior
   * only; no drag library enters the DS, and the grip is
   * never exported for hosts to render themselves). The
   * callback receives the DS-rendered grip element for the
   * row as its third argument and returns it wrapped in the
   * host's activator (web: its sortable activator element;
   * app: a long-press touchable). This is a wrap-only
   * contract — the host does not supply its own handle
   * visual. When omitted, each row renders the bare DS grip
   * exactly as before. A native host whose container IS the
   * list (DraggableFlatList) renders the row view from its
   * own renderItem instead and passes the handle to the row
   * directly.
   */
  renderDragHandle?: (row: RecipeIngredientRow, index: number, grip: ReactNode) => ReactNode;
};

/**
 * RecipeIngredientListView (#130, tranche T4; #1081; #1234): the
 * recipe form's ingredient list chrome as a view — the
 * labeled section, the add, optional add-heading, and
 * optional add-recipe-reference actions
 * in its label row, the empty state, the rows
 * (RecipeIngredientRowView) in order, and — while the host's
 * picker flow is open — the RecipeReferencePickerView below
 * the rows — landing the
 * sortable-list build under Stephen's drag boundary as
 * revised 2026-11-26 on #878: the DS owns the row views, the
 * list chrome, and the drag-handle visual (DragHandleView,
 * rendered by default), emitting field-change / add / remove
 * intents; hosts keep their drag containers and behavior,
 * and wrap the DS-rendered grip passed to
 * `renderDragHandle` in their own activator (#926).
 *
 * The list is controlled and owns no state: rows cross as
 * view-models, edits and removals report the row's key, an
 * add is a bare intent (the host mints the new row's key),
 * and a reorder performed in the host's drag container
 * crosses back as a new `rows` array — no drag library, and
 * no reorder callback, enters the design system.
 */
export function RecipeIngredientListView({
  label: labelProp,
  rows,
  emptyMessage: emptyMessageProp,
  addLabel: addLabelProp,
  onAdd,
  addHeadingLabel: addHeadingLabelProp,
  onAddHeading,
  addRecipeReferenceLabel: addRecipeReferenceLabelProp,
  onAddRecipeReference,
  referencePicker,
  onFieldChange,
  onRemove,
  renderDragHandle,
}: RecipeIngredientListViewProps) {
  const voice = useVoice();
  const label = labelProp ?? voice.recipeIngredientListView.label;
  const emptyMessage = emptyMessageProp ?? voice.recipeIngredientListView.emptyMessage;
  const addLabel = addLabelProp ?? voice.recipeIngredientListView.addLabel;
  const addHeadingLabel = addHeadingLabelProp ?? voice.recipeIngredientListView.addHeadingLabel;
  const addRecipeReferenceLabel =
    addRecipeReferenceLabelProp ?? voice.recipeIngredientListView.addRecipeReferenceLabel;
  return (
    <Col gap="m">
      <LabeledListSection
        label={label}
        addLabel={addLabel}
        addAccessibilityLabel={voice.recipeIngredientListView.addIngredientLabel}
        secondaryAddLabel={addHeadingLabel}
        secondaryAddAccessibilityLabel={voice.recipeIngredientListView.addHeadingAccessibilityLabel}
        tertiaryAddLabel={addRecipeReferenceLabel}
        tertiaryAddAccessibilityLabel={
          voice.recipeIngredientListView.addRecipeReferenceAccessibilityLabel
        }
        emptyMessage={emptyMessage}
        isEmpty={rows.length === 0}
        {...(onAdd ? { onAdd } : {})}
        {...(onAddHeading ? { onSecondaryAdd: onAddHeading } : {})}
        {...(onAddRecipeReference ? { onTertiaryAdd: onAddRecipeReference } : {})}
      >
        {rows.map((row, index) => (
          <RecipeIngredientRowView
            key={row.key}
            row={row}
            index={index}
            dragHandle={
              renderDragHandle
                ? renderDragHandle(row, index, <DragHandleView />)
                : <DragHandleView />
            }
            {...(onFieldChange ? { onFieldChange } : {})}
            {...(onRemove ? { onRemove } : {})}
          />
        ))}
      </LabeledListSection>
      {referencePicker ? <RecipeReferencePickerView {...referencePicker} /> : null}
    </Col>
  );
}

export { type RecipeIngredientField, type RecipeIngredientRow } from "./RecipeIngredientRowView.js";
export {
  type RecipeReferencePickerOption,
  type RecipeReferencePickerViewProps,
} from "./RecipeReferencePickerView.js";
