import type { ReactNode } from "react";

import { useVoice } from "../../voice/index.js";

import { DragHandleView } from "./DragHandleView.js";
import { LabeledListSection } from "./LabeledListSection.js";
import { RecipeInstructionRowView, type RecipeInstructionRow } from "./RecipeInstructionRowView.js";

export type RecipeInstructionListViewProps = {
  /** Section label. Defaults to the voice object's recipeInstructionListView label (#539). */
  label?: string;
  /** The rows, in display order (the #124 view-models). */
  rows: RecipeInstructionRow[];
  /** Shown when the list is empty. Defaults to the voice object's recipeInstructionListView empty message (#539). */
  emptyMessage?: string;
  /** The add action's label. Defaults to the voice object's recipeInstructionListView add label (#539). */
  addLabel?: string;
  /** Add intent: the host appends its own empty row (it owns
   * row keys and shape defaults). Renders the add action —
   * in the label row, where the hosts put it — only when
   * provided. */
  onAdd?: () => void;
  /** The add-heading action's label. Defaults to the voice object's recipeInstructionListView add-heading label (#1081). */
  addHeadingLabel?: string;
  /** Add-heading intent (#1081): the host appends its own
   * heading row (kind "heading"). Renders the add-heading
   * action beside the add-step action in the label row,
   * only when provided. */
  onAddHeading?: () => void;
  /** Body-change intent from a row: its key and the new text. */
  onBodyChange?: (rowKey: string, value: string) => void;
  /** Title-change intent from a step row: its key and the new title text (#1081). */
  onTitleChange?: (rowKey: string, value: string) => void;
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
  renderDragHandle?: (row: RecipeInstructionRow, index: number, grip: ReactNode) => ReactNode;
};

/**
 * RecipeInstructionListView (#130, tranche T4; #1081): the
 * recipe form's instruction list chrome as a view — the
 * labeled section, the add-step and optional add-heading
 * actions in its label row, the empty state, and the rows
 * (RecipeInstructionRowView) in order — landing the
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
 * no reorder callback, enters the design system. Step
 * numbers count step rows only (#1081): a heading row
 * renders as a section header and never consumes a number,
 * and numbering is continuous across sections.
 */
export function RecipeInstructionListView({
  label: labelProp,
  rows,
  emptyMessage: emptyMessageProp,
  addLabel: addLabelProp,
  onAdd,
  addHeadingLabel: addHeadingLabelProp,
  onAddHeading,
  onBodyChange,
  onTitleChange,
  onRemove,
  renderDragHandle,
}: RecipeInstructionListViewProps) {
  const voice = useVoice();
  const label = labelProp ?? voice.recipeInstructionListView.label;
  const emptyMessage = emptyMessageProp ?? voice.recipeInstructionListView.emptyMessage;
  const addLabel = addLabelProp ?? voice.recipeInstructionListView.addLabel;
  const addHeadingLabel = addHeadingLabelProp ?? voice.recipeInstructionListView.addHeadingLabel;
  let stepCount = 0;
  const stepNumbers: (number | null)[] = rows.map((row) => {
    if (row.kind === "heading") return null;
    stepCount += 1;
    return stepCount;
  });
  return (
    <LabeledListSection
      label={label}
      addLabel={addLabel}
      addAccessibilityLabel={voice.recipeInstructionListView.addInstructionLabel}
      secondaryAddLabel={addHeadingLabel}
      secondaryAddAccessibilityLabel={voice.recipeInstructionListView.addHeadingAccessibilityLabel}
      emptyMessage={emptyMessage}
      isEmpty={rows.length === 0}
      {...(onAdd ? { onAdd } : {})}
      {...(onAddHeading ? { onSecondaryAdd: onAddHeading } : {})}
    >
      {rows.map((row, index) => (
        <RecipeInstructionRowView
          key={row.key}
          row={row}
          index={index}
          stepNumber={stepNumbers[index] ?? null}
          dragHandle={
            renderDragHandle ? renderDragHandle(row, index, <DragHandleView />) : <DragHandleView />
          }
          {...(onBodyChange ? { onBodyChange } : {})}
          {...(onTitleChange ? { onTitleChange } : {})}
          {...(onRemove ? { onRemove } : {})}
        />
      ))}
    </LabeledListSection>
  );
}

export { type RecipeInstructionRow } from "./RecipeInstructionRowView.js";
