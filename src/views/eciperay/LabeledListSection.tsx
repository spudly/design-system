import type { ReactNode } from "react";

import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";
import { Button } from "../../widgets/actions/Button.js";
import { LabeledGroup } from "../../widgets/form/LabeledGroup.js";
import { Text } from "../../widgets/data/Text.js";

export type LabeledListSectionProps = {
  /** The section's label. */
  label: string;
  /** The add action's label (the caller resolves its default).
   * Rendered only when `onAdd` is provided. */
  addLabel: string;
  /** Accessibility label for the add action. */
  addAccessibilityLabel: string;
  /** Add intent: the host appends its own row. When provided, the
   * add action renders in the label row. */
  onAdd?: () => void;
  /** Optional second add action in the label row (#1081): the
   * add-heading intent's label (the caller resolves its default).
   * Rendered only when `onSecondaryAdd` is provided. */
  secondaryAddLabel?: string;
  /** Accessibility label for the secondary add action. */
  secondaryAddAccessibilityLabel?: string;
  /** Secondary add intent: the host appends its own heading row. */
  onSecondaryAdd?: () => void;
  /** Optional third add action in the label row (#1234): the
   * add-recipe-reference intent's label (the caller resolves
   * its default). Rendered only when `onTertiaryAdd` is provided. */
  tertiaryAddLabel?: string;
  /** Accessibility label for the tertiary add action. */
  tertiaryAddAccessibilityLabel?: string;
  /** Tertiary add intent: the host opens its reference picker. */
  onTertiaryAdd?: () => void;
  /** Shown when the list is empty. */
  emptyMessage: string;
  /** Whether the list has no rows. */
  isEmpty: boolean;
  /** The rows, in display order (rendered only when not empty). */
  children?: ReactNode;
};

/**
 * The labeled-list chrome shared by the recipe form's sortable
 * list views (RecipeIngredientListView, RecipeInstructionListView):
 * the labeled section, the add action in its label row, the empty
 * state, and the vertical row stack. Extracted for #587 phase 2 —
 * both list views carried an identical copy of this rendering.
 * Internal helper: not exported as a per-component view subpath and has no
 * story of its own; it is exercised through the list views' stories.
 * #1081 adds the optional secondary add action (add heading),
 * rendered beside the primary add action in the same label row.
 */
export function LabeledListSection({
  label,
  addLabel,
  addAccessibilityLabel,
  onAdd,
  secondaryAddLabel,
  secondaryAddAccessibilityLabel,
  onSecondaryAdd,
  tertiaryAddLabel,
  tertiaryAddAccessibilityLabel,
  onTertiaryAdd,
  emptyMessage,
  isEmpty,
  children,
}: LabeledListSectionProps) {
  const hasActions = Boolean(onAdd) || Boolean(onSecondaryAdd) || Boolean(onTertiaryAdd);
  return (
    <LabeledGroup
      label={label}
      action={
        hasActions ? (
          <Row gap="s">
            {onAdd ? (
              <Button ghost size="sm" accessibilityLabel={addAccessibilityLabel} onPress={onAdd}>
                {addLabel}
              </Button>
            ) : null}
            {onSecondaryAdd && secondaryAddLabel ? (
              <Button
                ghost
                size="sm"
                accessibilityLabel={secondaryAddAccessibilityLabel ?? secondaryAddLabel}
                onPress={onSecondaryAdd}
              >
                {secondaryAddLabel}
              </Button>
            ) : null}
            {onTertiaryAdd && tertiaryAddLabel ? (
              <Button
                ghost
                size="sm"
                accessibilityLabel={tertiaryAddAccessibilityLabel ?? tertiaryAddLabel}
                onPress={onTertiaryAdd}
              >
                {tertiaryAddLabel}
              </Button>
            ) : null}
          </Row>
        ) : null
      }
    >
      {isEmpty ? <Text variant="muted">{emptyMessage}</Text> : <Col gap="s">{children}</Col>}
    </LabeledGroup>
  );
}
