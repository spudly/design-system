import type { ReactNode } from "react";

import { useVoice } from "../../voice/index.js";

import { DragHandleView } from "./DragHandleView.js";
import { LabeledListSection } from "./LabeledListSection.js";
import { RecipeTipRowView, type RecipeTipRow } from "./RecipeTipRowView.js";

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
  /** Remove intent from a row: its key. */
  onRemove?: (rowKey: string) => void;
  /**
   * Wraps the DS-rendered drag grip for a row in the host's
   * drag activator — the ingredient/instruction lists'
   * contract (#926; Stephen's 2026-11-26 boundary on #878,
   * decided 2026-11-30: the DS owns the handle visual — the
   * DragHandleView grip — and hosts keep drag behavior
   * only; no drag library enters the DS, and the grip is
   * never exported for hosts to render themselves). The
   * callback receives the DS-rendered grip element for the
   * row as its third argument and returns it wrapped in the
   * host's activator (web: its sortable activator element;
   * app: a long-press touchable). This is a wrap-only
   * contract — the host does not supply its own handle
   * visual. When omitted, each row renders the bare DS grip
   * exactly as the lists do. A native host whose container
   * IS the list (DraggableFlatList) renders the row view
   * from its own renderItem instead and passes the handle
   * to the row directly.
   */
  renderDragHandle?: (row: RecipeTipRow, index: number, grip: ReactNode) => ReactNode;
};

/**
 * RecipeTipsEditorView (#1056): the recipe form's tips editor
 * — the labeled section, the add action in its label row, the
 * empty state, and one RecipeTipRowView per tip. It is an
 * internal view composed by RecipeFormPage through the page's
 * `tips` data prop, following the ingredient/instruction list
 * pattern: the page renders the section itself and hosts keep
 * only data, state, and callbacks.
 *
 * The editor is controlled and owns no state, on the recipe
 * form lists' contract: rows cross as view-models, edits and
 * removals report the row's key, and an add is a bare intent
 * (the host mints the new row's key). Tips reorder by drag
 * only (Stephen, 2026-12-05; the move up / move down buttons
 * were removed 2026-12-06 because drag makes them
 * redundant), under the lists' drag boundary: the editor
 * renders the DragHandleView grip by default, or the host's
 * activator-wrapped grip through `renderDragHandle` — no
 * drag library enters this view, and a reorder performed in
 * the host's drag container crosses back as a new `rows`
 * array, exactly as on the ingredient/instruction lists.
 */
export function RecipeTipsEditorView({
  label: labelProp,
  rows,
  emptyMessage: emptyMessageProp,
  addLabel: addLabelProp,
  onAdd,
  onTextChange,
  onRemove,
  renderDragHandle,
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
          dragHandle={renderDragHandle ? renderDragHandle(row, index, <DragHandleView />) : <DragHandleView />}
          {...(onTextChange ? { onTextChange } : {})}
          {...(onRemove ? { onRemove } : {})}
        />
      ))}
    </LabeledListSection>
  );
}

export { type RecipeTipRow } from "./RecipeTipRowView.js";
