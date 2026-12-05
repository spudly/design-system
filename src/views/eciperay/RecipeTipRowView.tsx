import type { ReactNode } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { ButtonRow } from "../../widgets/actions/ButtonRow.js";
import { FieldRow } from "../../widgets/form/FieldRow.js";
import { TextField } from "../../widgets/form/TextField.js";
import { Col } from "../../widgets/layout/Col.js";
import { useVoice } from "../../voice/index.js";

/**
 * One tip row's view-model: the host's stable row identity
 * (`key`, which its form state keys on) and the tip's text.
 * The tip's number is its position in the list, never data —
 * it names the row's field and actions from the row's index.
 */
export type RecipeTipRow = {
  key: string;
  text: string;
};

/** The direction a move intent asks the host to shift a row. */
export type RecipeTipMoveDirection = "up" | "down";

export type RecipeTipRowViewProps = {
  /** The row's view-model (the contract above). */
  row: RecipeTipRow;
  /** The row's position in its list: names the row's field
   * and actions for assistive tech, through the voice
   * object's recipeTipRowView formatters (#539). */
  index: number;
  /**
   * The drag handle for this row — the same contract as the
   * ingredient and instruction rows. Stephen's 2026-11-26
   * boundary revision on #878: the design system owns the
   * handle visual (DragHandleView's grip) and hosts keep
   * drag behavior — no drag library enters the DS. The
   * editor view passes the DS grip by default, or the
   * host's own handle when the host binds one through its
   * drag container (dnd-kit on web, DraggableFlatList on
   * native). Omitted on a directly rendered row, the row
   * renders without a handle.
   */
  dragHandle?: ReactNode;
  /** Whether the row can move toward the head of the list.
   * The editor passes false for the first row, whose move-up
   * action then renders disabled; a row rendered outside the
   * editor leaves it unset and its move-up action stays live. */
  canMoveUp?: boolean | undefined;
  /** Whether the row can move toward the tail of the list:
   * the counterpart of `canMoveUp` for the last row. */
  canMoveDown?: boolean | undefined;
  /** Text-change intent: the row's key and the new text. The
   * host folds it into its form state. */
  onTextChange?: (rowKey: string, value: string) => void;
  /** Move intent: the row's key and the direction. Renders
   * the move actions only when provided. */
  onMove?: (rowKey: string, direction: RecipeTipMoveDirection) => void;
  /** Remove intent: the row's key. Renders the remove action
   * only when provided. */
  onRemove?: (rowKey: string) => void;
};

/**
 * RecipeTipRowView (#1056): one editable recipe tip as a
 * view — the tip's text field beside its drag handle, over
 * its move up / move down and remove actions, composed from
 * the DS fields so hosts no longer build the row from raw
 * inputs. The actions sit under the field, not beside it:
 * three labeled actions beside the field would squeeze a
 * sentence-length tip to a sliver of the row, so the field
 * keeps the row's remaining width and the actions take
 * their own line.
 *
 * The row is controlled and owns no state: the text crosses
 * as the view-model, every edit reports the row's key, and
 * reordering never enters the row — the host's drag
 * container owns the gesture (Stephen, 2026-12-05: tips
 * reorder by drag, the ingredient/instruction pattern) and
 * feeds the new order back in as a new rows array on the
 * editor view; a move is likewise an intent, and the
 * boundary rows' move actions render disabled, because a
 * move the list cannot perform must not invite activation.
 * With no text-change intent bound, the field renders
 * non-editable: a read-only rendering must not invite edits
 * it cannot report.
 */
export function RecipeTipRowView({
  row,
  index,
  dragHandle,
  canMoveUp = true,
  canMoveDown = true,
  onTextChange,
  onMove,
  onRemove,
}: RecipeTipRowViewProps) {
  const voice = useVoice();
  const position = index + 1;
  return (
    <Col gap="s">
      <FieldRow>
        {dragHandle ?? null}
        <TextField
          grow
          accessibilityLabel={voice.recipeTipRowView.tipLabel(position)}
          placeholder={voice.recipeTipRowView.placeholder}
          readOnly={onTextChange === undefined}
          value={row.text}
          onChangeText={(value) => {
            onTextChange?.(row.key, value);
          }}
        />
      </FieldRow>
      {onMove || onRemove ? (
        <ButtonRow>
          {onMove ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                disabled={!canMoveUp}
                accessibilityLabel={voice.recipeTipRowView.moveTipUpLabel(position)}
                onPress={() => {
                  onMove(row.key, "up");
                }}
              >
                {voice.recipeTipRowView.moveUpLabel}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!canMoveDown}
                accessibilityLabel={voice.recipeTipRowView.moveTipDownLabel(position)}
                onPress={() => {
                  onMove(row.key, "down");
                }}
              >
                {voice.recipeTipRowView.moveDownLabel}
              </Button>
            </>
          ) : null}
          {onRemove ? (
            <Button
              variant="danger"
              size="sm"
              accessibilityLabel={voice.recipeTipRowView.removeTipLabel(position)}
              onPress={() => {
                onRemove(row.key);
              }}
            >
              {voice.recipeTipRowView.removeLabel}
            </Button>
          ) : null}
        </ButtonRow>
      ) : null}
    </Col>
  );
}
