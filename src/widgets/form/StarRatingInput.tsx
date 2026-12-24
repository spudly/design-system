/* eslint-disable max-lines -- single cohesive form component (star row, input state, and render in one definition); splitting it would scatter one component across files (#902 T4) */
import { useId } from "react";
import { isWeb } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import type { ColProps } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { Text } from "../data/Text.js";
import { useVoice } from "../../voice/Voice.js";

import { FieldError } from "./FieldError.js";

/**
 * The star cells (#746, Option B): a centered 44px-minimum
 * Col; the button form adds the pointer cursor. The press and
 * a11y props ride Col's passthrough from the use sites.
 */
type StarCellProps = Omit<ColProps, "minWidth" | "minHeight" | "center" | "middle" | "cursor">;

function StarButton({ ...rest }: StarCellProps) {
  return <Col center middle minWidth={44} minHeight={44} cursor="pointer" {...rest} />;
}

function StarCell({ ...rest }: StarCellProps) {
  return <Col center middle minWidth={44} minHeight={44} {...rest} />;
}

type StarRatingTone = "default" | "dark";

export type StarRatingInputProps = {
  /** Current rating, 0–5. */
  value: number;
  /** Called with the new rating (1–5, or 0 when `allowClear` clears it) when a star is pressed. */
  onChange: (value: number) => void;
  /** Label for the rating group, announced as the radiogroup's accessible name. */
  label?: string;
  /**
   * Color treatment for the stars. `default` renders unselected stars in
   * gray, for light surfaces. `dark` is for dark surfaces (e.g. the
   * cooking-mode overlay): unselected stars render near-white at reduced
   * opacity so they stay visible without competing with selected stars,
   * and the label renders in the same near-white ink at full opacity so
   * it stays legible against the dark surface (#334). Selected stars
   * render in the amber tone either way.
   */
  tone?: StarRatingTone;
  /**
   * When true, pressing the star that matches the current rating clears
   * the rating (calls `onChange` with 0). Defaults to false, so call
   * sites that implement toggle-off themselves are unaffected.
   */
  allowClear?: boolean;
  /**
   * When true, the rating renders as a static display: the stars are not
   * buttons and presses do nothing. `onChange` is never called.
   */
  readOnly?: boolean;
  /** When true, the input is inert and dimmed; presses do nothing. */
  disabled?: boolean;
  /**
   * Validation error (#804): rendered below the stars through
   * the shared FieldError (an Alert); the radiogroup carries
   * `aria-invalid` / `aria-describedby` pointing at it.
   */
  error?: string;
  /** Element id for the rating group; its error wiring derives from it. */
  id?: string;
};

/**
 * Interactive 5-star rating using ★ glyphs. Uses radiogroup semantics: the
 * container is `role="radiogroup"` and each star is a real button with
 * `role="radio"` and `aria-checked`. Selected stars render in an amber
 * tone, unselected in gray (or near-white at reduced opacity with
 * `tone="dark"`); every star is a ≥44px touch target. With `readOnly`,
 * the same stars render as a static, non-interactive display. With
 * `disabled`, the stars leave the focus order on both platforms —
 * `focusable={false}` on native, `tabIndex={-1}` on web (the Badge /
 * Button disabled treatment) — and the disabled state is
 * announced consistently: the translator's `aria-disabled` is
 * restated explicitly on web after the Tamagui `disabled` prop, so
 * a disabled star can never render with a contradictory
 * `aria-disabled="false"` (#316).
 */
function InteractiveStar({
  star,
  selected,
  style,
  disabled,
  allowClear,
  value,
  onChange,
  rateLabel,
}: {
  star: number;
  selected: boolean;
  style: { color: string; opacity: number };
  disabled: boolean;
  allowClear: boolean;
  value: number;
  onChange: (value: number) => void;
  rateLabel: string;
}) {
  // Web keyboard activation for an enabled star (the
  // CardRow pattern): a view carrying a role is made
  // focusable by its tabIndex, and the button keys —
  // Enter and Space — invoke the same change as a press.
  // A held key's repeats are ignored, matching a native
  // button. Disabled stars never activate.
  const handleKeyDown = (event: {
    key: string;
    repeat?: boolean;
    preventDefault: () => void;
  }) => {
    if (!disabled && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      if (!event.repeat) {
        onChange(allowClear && star === value ? 0 : star);
      }
    }
  };
  return (
    <StarButton
      {...platformAccessibilityProps({
        accessibilityRole: "radio",
        accessibilityState: { disabled },
        accessibilityLabel: rateLabel,
      })}
      aria-checked={selected}
      disabled={disabled}
      {...(disabled && !isWeb
        ? // Native focus removal (#316): React Native's
          // `focusable={false}` takes a disabled star out of
          // the keyboard / switch-access focus order. The
          // prop is an RN View prop Tamagui's stack types do
          // not declare, so it rides a native-only spread
          // (the Slider nativeAdjustProps pattern); Tamagui
          // forwards it to the RN View at runtime. Web gets
          // `tabIndex={-1}` below instead.
          ({ focusable: false } as Record<string, unknown>)
        : null)}
      tabIndex={disabled ? -1 : 0}
      {...(isWeb ? { "aria-disabled": disabled } : null)}
      onPress={() => {
        if (disabled) {
          return;
        }
        onChange(allowClear && star === value ? 0 : star);
      }}
      onKeyDown={handleKeyDown}
    >
      <Text
        style={{
          fontSize: tokens.typography.fontSize["3xl"],
          color: style.color,
          opacity: style.opacity,
        }}
      >
        ★
      </Text>
    </StarButton>
  );
}

export function StarRatingInput({
  value,
  onChange,
  label,
  tone = "default",
  allowClear = false,
  readOnly = false,
  disabled = false,
  error,
  id: idProp,
}: StarRatingInputProps) {
  const voice = useVoice();
  const autoId = useId();
  const id = idProp ?? autoId;
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const stars = [1, 2, 3, 4, 5];

  const starStyle = (star: number) => {
    const selected = star <= value;
    if (selected) {
      return { color: tokens.colors.warning.warning6, opacity: 1 };
    }
    return tone === "dark"
      ? { color: tokens.colors.gray.gray1, opacity: 0.3 }
      : { color: tokens.colors.gray.gray4, opacity: 1 };
  };

  return (
    <Col gap="xs">
      {label ? (
        <Text
          id={labelId}
          style={tone === "dark" ? { color: tokens.colors.gray.gray1 } : undefined}
        >
          {label}
        </Text>
      ) : null}
      {readOnly ? (
        <Row
          {...platformAccessibilityProps({
            accessibilityRole: "image",
            accessibilityLabel: voice.starRatingInput.ratedLabel(value),
          })}
          aria-label={voice.starRatingInput.ratedLabel(value)}
        >
          {stars.map((star) => {
            const style = starStyle(star);
            return (
              <StarCell key={star}>
                <Text
                  style={{
                    fontSize: tokens.typography.fontSize["3xl"],
                    color: style.color,
                    opacity: style.opacity,
                  }}
                >
                  ★
                </Text>
              </StarCell>
            );
          })}
        </Row>
      ) : (
        <Row
          {...platformAccessibilityProps({ accessibilityRole: "radiogroup" })}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : voice.starRatingInput.label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          opacity={disabled ? 0.5 : 1}
        >
          {stars.map((star) => (
            <InteractiveStar
              key={star}
              star={star}
              selected={star <= value}
              style={starStyle(star)}
              disabled={disabled}
              allowClear={allowClear}
              value={value}
              onChange={onChange}
              rateLabel={voice.starRatingInput.rateLabel(star)}
            />
          ))}
        </Row>
      )}
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
