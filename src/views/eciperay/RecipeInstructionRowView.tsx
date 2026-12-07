import type { ReactNode } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { Col } from "../../widgets/layout/Col.js";
import { Center } from "../../widgets/layout/Center.js";
import { FieldRow } from "../../widgets/form/FieldRow.js";
import { Text } from "../../widgets/data/Text.js";
import { TextAreaField } from "../../widgets/form/TextAreaField.js";
import { TextField } from "../../widgets/form/TextField.js";
import { useVoice } from "../../voice/index.js";

/**
 * One instruction row's view-model: the settled #124 row
 * contract, extended in #1081 (eciperay #896 tranche 2).
 * `key` is the host's stable row identity (its drag
 * containers key on it); the step's number is derived from
 * its position among STEP rows only — heading rows never
 * consume a step number.
 *
 * `kind` discriminates the row: `"step"` (default when
 * absent, so flat lists render exactly as before) or
 * `"heading"` — a section heading whose text rides in
 * `body`, exactly like the eciperay model (heading rows:
 * `body` = heading text, `title: null`). A step row's
 * `title` is its optional name (HowToStep.name), rendered
 * as a title field above the body.
 */
export type RecipeInstructionRow = {
  key: string;
  body: string;
  kind?: "step" | "heading";
  title?: string | null;
};

export type RecipeInstructionRowViewProps = {
  /** The row's view-model (the #124 contract above). */
  row: RecipeInstructionRow;
  /** The row's position in its list: names the row's fields
   * and actions for assistive tech, through the voice
   * object's recipeInstructionRowView formatters (#539). */
  index: number;
  /**
   * The step's display number (1-based, counting step rows
   * only — headings never consume a number, #1081). The
   * list view supplies it; a directly rendered row falls
   * back to `index + 1`.
   */
  stepNumber?: number | null;
  /**
   * The drag handle for this row. Stephen's 2026-11-26
   * boundary revision on #878: the design system owns the
   * handle visual (DragHandleView's grip) and hosts keep
   * drag behavior — no drag library enters the DS. The list
   * view passes the DS grip by default, or the host's own
   * handle when the host binds one through its drag
   * container (dnd-kit on web, DraggableFlatList on native).
   * Omitted on a directly rendered row, the row renders
   * without a handle (a read-only-order context).
   */
  dragHandle?: ReactNode;
  /** Body-change intent: the row's key and the new text. For
   * a heading row this edits the heading text, keyed exactly
   * like a step row (#1081). */
  onBodyChange?: (rowKey: string, value: string) => void;
  /** Title-change intent for a step row: its key and the new
   * title text. When provided, a step row renders its title
   * field above the body; when absent, a non-empty title
   * still renders read-only above the body. */
  onTitleChange?: (rowKey: string, value: string) => void;
  /** Remove intent: the row's key. Renders the remove action
   * only when provided. */
  onRemove?: (rowKey: string) => void;
};

/**
 * RecipeInstructionRowView (#130, tranche T4; #1081): one
 * editable instruction row as a view — for a step row, the
 * step number, the optional title field, the body field,
 * the drag handle, and the remove action; for a heading row,
 * a section-header row: the heading text field, the drag
 * handle, and the remove action, with no step number.
 * Composed from the DS fields so hosts no longer build the
 * row from raw inputs beside their drag containers.
 *
 * The row is controlled and owns no state: the body/title
 * cross as the view-model, every edit reports the row's key,
 * and reordering never enters the row — the host's drag
 * container owns the gesture and feeds the new order back in
 * as a new rows array on the list view (step numbers
 * re-derive from step-row position on the next render). With
 * no change intent bound, the fields render non-editable: a
 * read-only rendering must not invite edits it cannot report.
 */
export function RecipeInstructionRowView({
  row,
  index,
  stepNumber,
  dragHandle,
  onBodyChange,
  onTitleChange,
  onRemove,
}: RecipeInstructionRowViewProps) {
  const voice = useVoice();
  const position = index + 1;
  if (row.kind === "heading") {
    return (
      <FieldRow>
        {dragHandle ?? null}
        <Col grow shrink>
          <TextField
            grow
            accessibilityLabel={voice.recipeInstructionRowView.headingLabel(position)}
            placeholder={voice.recipeInstructionRowView.headingPlaceholder}
            readOnly={onBodyChange === undefined}
            value={row.body}
            onChangeText={(value) => {
              onBodyChange?.(row.key, value);
            }}
          />
        </Col>
        {onRemove ? (
          <Button
            variant="danger"
            size="sm"
            accessibilityLabel={voice.recipeInstructionRowView.removeHeadingLabel(position)}
            onPress={() => {
              onRemove(row.key);
            }}
          >
            {voice.recipeInstructionRowView.removeLabel}
          </Button>
        ) : null}
      </FieldRow>
    );
  }
  const displayNumber = stepNumber ?? position;
  const showTitle =
    onTitleChange !== undefined ||
    (row.title !== null && row.title !== undefined && row.title !== "");
  return (
    <FieldRow>
      {dragHandle ?? null}
      <Center horizontal={false}>
        <Text variant="muted">{`${displayNumber}.`}</Text>
      </Center>
      <Col grow shrink gap="s">
        {showTitle ? (
          <TextField
            accessibilityLabel={voice.recipeInstructionRowView.titleLabel(displayNumber)}
            placeholder={voice.recipeInstructionRowView.titlePlaceholder}
            readOnly={onTitleChange === undefined}
            value={row.title ?? ""}
            onChangeText={(value) => {
              onTitleChange?.(row.key, value);
            }}
          />
        ) : null}
        <TextAreaField
          {...(showTitle ? { size: "lg" as const } : {})}
          accessibilityLabel={voice.recipeInstructionRowView.stepLabel(displayNumber)}
          readOnly={onBodyChange === undefined}
          numberOfLines={2}
          value={row.body}
          onChangeText={(value) => {
            onBodyChange?.(row.key, value);
          }}
        />
      </Col>
      {onRemove ? (
        <Button
          variant="danger"
          size="sm"
          accessibilityLabel={voice.recipeInstructionRowView.removeStepLabel(displayNumber)}
          onPress={() => {
            onRemove(row.key);
          }}
        >
          {voice.recipeInstructionRowView.removeLabel}
        </Button>
      ) : null}
    </FieldRow>
  );
}
