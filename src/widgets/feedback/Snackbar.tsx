import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";
import { politeLiveRegionProps } from "../accessibility.js";
import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";

export type SnackbarProps = {
  /** The message the panel announces and displays. Host-owned copy. */
  message: string;
  /**
   * Whether the panel is shown. Visibility is host-controlled:
   * the host mounts the snackbar with `open` set from its own
   * state (e.g. a pending undo) and clears it on action, dismiss,
   * or its own auto-dismiss timer. Defaults to true, so a host
   * that mounts the panel only while it should show can omit it.
   */
  open?: boolean;
  /** Visible label of the action control (e.g. "Undo"). */
  actionLabel?: string;
  /** Fires when the action control is pressed. */
  onAction?: () => void;
  /**
   * Accessible name of the action control, when the visible label
   * alone does not name it (e.g. "Undo the last meal plan edit"
   * for a visible "Undo"). Host-supplied; defaults to
   * `actionLabel`.
   */
  actionAccessibilityLabel?: string;
  /** Visible label of the dismiss control (e.g. "Dismiss"). */
  dismissLabel?: string;
  /** Fires when the dismiss control is pressed. */
  onDismiss?: () => void;
  /**
   * Accessible name of the dismiss control, when the visible
   * label alone does not name it (e.g. "Dismiss the undo
   * message"). Host-supplied; defaults to `dismissLabel`.
   */
  dismissAccessibilityLabel?: string;
};

/**
 * Snackbar (design-system #969): the bottom-anchored message +
 * action panel for a transient, reversible outcome — the meal-plan
 * undo surface eciperay #777 needs, following the Google Calendar
 * post-drag pattern its host implementation used: a floating panel
 * inset from the screen edges at the bottom, holding the message
 * and its action / dismiss controls in one wrapping row.
 *
 * Purely presentational. The host owns the lifecycle: visibility
 * (`open`), the copy (message and both labels), both callbacks,
 * and any auto-dismiss timing (the host's pending-undo hook owns
 * its timer; this component runs none). The DS owns the rendering
 * completely — panel treatment, placement, and control styling
 * live here in tokens, and the props are semantic only: no styling
 * props cross this boundary.
 *
 * Accessibility: the panel is a polite live region
 * (`politeLiveRegionProps` — `role="status"` on web,
 * `accessibilityLiveRegion="polite"` on native; `status` is not a
 * valid React Native `accessibilityRole` and crashes Android —
 * spudly/eciperay#156), so the message is announced when the panel
 * appears. Both controls are DS Buttons whose accessible names are
 * the host-supplied accessibility labels (falling back to their
 * visible labels).
 *
 * The panel treatment matches the Toast card: theme surface fill
 * with a 1px border and the md shadow, so its edge stays defined
 * in both modes. The bottom anchoring rides the `style` channel
 * (the ActionBar pattern): the layout primitives omit the
 * position-inset props, so the insets — one spacing step in from
 * the left, right, and bottom edges, matching the #799 host
 * panel's margin — are composed there.
 */
export function Snackbar({
  message,
  open = true,
  actionLabel,
  onAction,
  actionAccessibilityLabel,
  dismissLabel,
  onDismiss,
  dismissAccessibilityLabel,
}: SnackbarProps) {
  if (!open) {
    return null;
  }
  const showAction = actionLabel !== undefined && onAction !== undefined;
  const showDismiss = dismissLabel !== undefined && onDismiss !== undefined;
  return (
    <Col
      name="Snackbar"
      position="absolute"
      zIndex={10}
      backgroundColor="$surface"
      borderWidth={1}
      borderColor="$borderColor"
      borderRadius={tokens.radii.xl}
      p="l"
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
      {...politeLiveRegionProps}
    >
      <Row wrap middle gap="l">
        <Text
          style={{
            flex: 1,
            color: "$color",
            fontSize: tokens.typography.fontSize.lg,
          }}
        >
          {message}
        </Text>
        {showAction ? (
          <Button
            ghost
            size="sm"
            onPress={onAction}
            accessibilityLabel={actionAccessibilityLabel ?? actionLabel}
          >
            {actionLabel}
          </Button>
        ) : null}
        {showDismiss ? (
          <Button
            ghost
            variant="secondary"
            size="sm"
            onPress={onDismiss}
            accessibilityLabel={dismissAccessibilityLabel ?? dismissLabel}
          >
            {dismissLabel}
          </Button>
        ) : null}
      </Row>
    </Col>
  );
}
