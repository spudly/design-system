/* eslint-disable max-lines -- single cohesive form-field component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { useId, useState } from "react";
import { Input as TamaguiInput, styled } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { MinusCircleIcon } from "../../icons/MinusCircleIcon.js";
import { PlusCircleIcon } from "../../icons/PlusCircleIcon.js";
import { groupRoleProps, platformAccessibilityProps } from "../accessibility.js";
import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";

import { FieldError } from "./FieldError.js";

const StyledValueInput = styled(TamaguiInput, {
  name: "NumberStepperValue",

  backgroundColor: "$fieldBackground",
  borderWidth: 1,
  // Input boundaries need ≥3:1 against adjacent colors (WCAG 1.4.11) —
  // $textMuted, as in TextField.
  borderColor: "$textMuted",
  borderRadius: "$radiusMd",
  minHeight: 44,
  paddingHorizontal: tokens.spacing[2],
  fontSize: tokens.typography.fontSize.md,
  color: "$color",
  textAlign: "center",
});

/**
 * One circled step button (the `circledOutlineButtons` form):
 * a ≥44px press target carrying ONLY the Feather circled glyph
 * (minus-circle / plus-circle at 36px) — no button frame, fill,
 * or border, so the circle Stephen asked for is the glyph's own
 * (PR #1071 review, 2026-12-05). Press handling mirrors the
 * RatingStars press form: the handler cancels the event's
 * default, and the target is keyboard-operable on web (a focus
 * stop with Enter/Space activation, no held-key repeats). A
 * disabled step (at the min/max bound, or a disabled stepper)
 * dims and never activates.
 */
export function CircledStepButton({
  direction,
  disabled,
  accessibilityLabel,
  onPress,
}: {
  /** Which step this button performs: "decrease" renders the minus-circle glyph, "increase" the plus-circle glyph. */
  direction: "decrease" | "increase";
  /** Whether the step is unavailable (a disabled stepper, or the value already at the bound this direction steps toward): the button dims, leaves the tab order, and never activates. */
  disabled: boolean;
  /** The button's accessible name, announced by assistive technology in place of the glyph, which carries no text of its own. */
  accessibilityLabel: string;
  /** Called when the button is pressed or activated with Enter/Space; never called while `disabled`. */
  onPress: () => void;
}) {
  const handlePress = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (!disabled) {
      onPress();
    }
  };
  const handleKeyDown = (event: {
    key: string;
    preventDefault: () => void;
    repeat?: boolean;
  }) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat && !disabled) {
        onPress();
      }
    }
  };
  const Glyph = direction === "decrease" ? MinusCircleIcon : PlusCircleIcon;
  return (
    <Col
      center
      middle
      minWidth={44}
      minHeight={44}
      cursor={disabled ? undefined : "pointer"}
      opacity={disabled ? 0.5 : 1}
      onPress={handlePress}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      {...platformAccessibilityProps({
        accessibilityRole: "button",
        accessibilityLabel,
        accessibilityState: { disabled },
      })}
    >
      <Glyph size={36} color={tokens.colors.gray.gray10} />
    </Col>
  );
}

export type NumberStepperProps = {
  /** The current value. Controlled — the host owns it and updates it from `onChange`. */
  value: number;
  /** Called with the next value when the −/+ buttons step or an edited entry commits (snapped to `step`, clamped to `min`/`max`). */
  onChange: (value: number) => void;
  /** Lowest value the stepper allows; stepping or typing below it clamps to it. */
  min?: number;
  /** Highest value the stepper allows; stepping or typing above it clamps to it. */
  max?: number;
  /** Amount each −/+ press moves the value, and the granularity typed entries snap to. Defaults to 1. */
  step?: number;
  /** Label rendered above the stepper; it also generates the −/+ buttons' accessible names unless those are overridden. */
  label?: string;
  /**
   * "stacked" (default): the label sits on its own line above the
   * stepper. "inline": label and stepper share one row (label left,
   * stepper right) — for compact control rows where the stacked form
   * wastes a line and pushes surrounding content down (#73).
   */
  layout?: "stacked" | "inline";
  /**
   * The value display becomes a directly editable numeric field
   * (default false: the value is read-only text, stepped only via
   * the −/+ buttons). Editable renders a text input with the
   * numeric keypad (`keyboardType` / `inputMode`) so a user can
   * type an arbitrary value instead of stepping to it one tap at
   * a time (#73). It deliberately does NOT use a number-type
   * input on web: browsers render their own native spin buttons
   * inside one, duplicating this stepper's own −/+ buttons
   * (#181) — and the commit path below already parses, snaps, and
   * clamps the typed text, so the native number semantics are not
   * load-bearing. Typing does
   * not commit per keystroke: the entry commits on blur or submit,
   * snapped to the nearest `step` and clamped to `min`/`max`; an
   * empty or non-numeric entry commits nothing and the field
   * restores the current value.
   */
  editable?: boolean;
  /**
   * Accessible names for the −/+ buttons, overriding the names
   * generated from `label` (`Decrease ${label}` / `Increase
   * ${label}`). For callers whose button names come from their
   * own copy source (e.g. the #539 voice slots) instead of the
   * generated pattern; unset keeps the generated names.
   */
  decreaseAccessibilityLabel?: string;
  /** Accessible name for the + button, overriding the name generated from `label` (`Increase ${label}`) — the mirror of `decreaseAccessibilityLabel`. */
  increaseAccessibilityLabel?: string;
  /**
   * The −/+ buttons render as the Feather circled −/+ ICONS
   * (minus-circle / plus-circle glyphs — the circle is part of
   * the glyph, not a rounded button frame; the bottom-sheet
   * treatment, #1067 as corrected on Stephen's PR #1071 review
   * 2026-12-05) instead of the filled secondary buttons, and
   * the value field goes plain in the same treatment: bold
   * text with no background and no border. The stepping
   * semantics are unchanged.
   */
  circledOutlineButtons?: boolean;
  /** When true, the whole stepper is inert and dimmed: both buttons (and the editable field, when present) are disabled. */
  disabled?: boolean;
  /**
   * Validation error (#804): rendered below the stepper
   * through the shared FieldError (an Alert); the controls
   * group (and the editable input, when present) carries
   * `aria-invalid` / `aria-describedby` pointing at it.
   */
  error?: string;
  /** Element id for the stepper's controls group; its error wiring derives from it. */
  id?: string;
};

/**
 * Increment/decrement stepper: [−] value [+]. The value display announces
 * changes via `aria-live="polite"`. The −/+ buttons disable at the min/max
 * bounds and are always ≥44px targets. An optional `label` names the group
 * for assistive technology (the grouping role itself is web-only —
 * `group` is not a valid React Native `accessibilityRole`; see
 * `accessibility.ts`, spudly/eciperay#156).
 *
 * The value box is a fixed width (spacing[10]) so a digit-count change
 * (9 → 10) never shifts the + button — no layout jumps (#73). With
 * `editable`, the value box is a fixed-width (spacing[16]) number
 * input instead, wide enough for the large values direct entry
 * exists for; the buttons keep their positions either way.
 */
export function NumberStepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  layout = "stacked",
  editable = false,
  decreaseAccessibilityLabel,
  increaseAccessibilityLabel,
  circledOutlineButtons = false,
  disabled = false,
  error,
  id: idProp,
}: NumberStepperProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;
  // The editable field's uncommitted text; null while not editing, so
  // the field shows the (externally owned) value.
  const [draft, setDraft] = useState<string | null>(null);
  const canDecrement = min === undefined || value - step >= min;
  const canIncrement = max === undefined || value + step <= max;

  const commitDraft = () => {
    if (disabled) {
      setDraft(null);
      return;
    }
    if (draft === null) {
      return;
    }
    // Number("") is 0, not NaN: without this guard a cleared field
    // would commit 0 (snapped/clamped) instead of committing
    // nothing, as documented on the `editable` prop.
    if (draft.trim() === "") {
      setDraft(null);
      return;
    }
    const parsed = Number(draft.trim());
    setDraft(null);
    if (!Number.isFinite(parsed)) {
      return;
    }
    // Snap to the step grid, then clamp into the bounds the buttons
    // disable at: a typed 0 with min 1 lands on 1 rather than being
    // rejected, and an over-max entry lands on max.
    let next = Number((Math.round(parsed / step) * step).toFixed(10));
    if (min !== undefined) {
      next = Math.max(min, next);
    }
    if (max !== undefined) {
      next = Math.min(max, next);
    }
    if (next !== value) {
      onChange(next);
    }
  };

  const controls = (
    <Row
      middle
      gap="s"
      opacity={disabled ? 0.5 : 1}
      {...(label ? groupRoleProps : {})}
      {...platformAccessibilityProps({ accessibilityLabel: label })}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      {circledOutlineButtons ? (
        <CircledStepButton
          direction="decrease"
          disabled={disabled || !canDecrement}
          accessibilityLabel={
            decreaseAccessibilityLabel ?? (label ? `Decrease ${label}` : "Decrease value")
          }
          onPress={() => {
            setDraft(null);
            onChange(value - step);
          }}
        />
      ) : (
        <Button
          variant="secondary"
          size="md"
          disabled={disabled || !canDecrement}
          onPress={() => {
            if (disabled) {
              return;
            }
            setDraft(null);
            onChange(value - step);
          }}
          accessibilityLabel={
            decreaseAccessibilityLabel ?? (label ? `Decrease ${label}` : "Decrease value")
          }
        >
          −
        </Button>
      )}
      {editable ? (
        <StyledValueInput
          disabled={disabled}
          type="text"
          keyboardType="numeric"
          inputMode="numeric"
          aria-live="polite"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...platformAccessibilityProps({
            accessibilityLabel: label ? `${label} value` : "Value",
          })}
          minWidth={tokens.spacing[10]}
          width={tokens.spacing[16]}
          {...(circledOutlineButtons
            ? {
                backgroundColor: "transparent" as const,
                borderWidth: 0,
                fontWeight: tokens.typography.fontWeight.bold,
              }
            : {})}
          value={draft ?? String(value)}
          onChangeText={setDraft}
          onBlur={commitDraft}
          onSubmitEditing={commitDraft}
          selectTextOnFocus
        />
      ) : (
        <Text
          variant={circledOutlineButtons ? "strong" : "body"}
          textAlign="center"
          minWidth={tokens.spacing[10]}
          aria-live="polite"
        >
          {value}
        </Text>
      )}
      {circledOutlineButtons ? (
        <CircledStepButton
          direction="increase"
          disabled={disabled || !canIncrement}
          accessibilityLabel={
            increaseAccessibilityLabel ?? (label ? `Increase ${label}` : "Increase value")
          }
          onPress={() => {
            setDraft(null);
            onChange(value + step);
          }}
        />
      ) : (
        <Button
          variant="secondary"
          size="md"
          disabled={disabled || !canIncrement}
          onPress={() => {
            if (disabled) {
              return;
            }
            setDraft(null);
            onChange(value + step);
          }}
          accessibilityLabel={
            increaseAccessibilityLabel ?? (label ? `Increase ${label}` : "Increase value")
          }
        >
          +
        </Button>
      )}
    </Row>
  );

  if (layout === "inline") {
    return (
      <Col gap="xs">
        <Row middle between gap="m">
          {label ? (
            <Text
              fontSize={tokens.typography.fontSize.sm}
              fontWeight={tokens.typography.fontWeight.medium}
              color={tokens.colors.gray.gray8}
            >
              {label}
            </Text>
          ) : null}
          {controls}
        </Row>
        {error ? <FieldError error={error} id={errorId} /> : null}
      </Col>
    );
  }

  return (
    <Col gap="xs">
      {label ? <Text variant="hint">{label}</Text> : null}
      {controls}
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
