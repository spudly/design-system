import { useId, type CSSProperties, type ReactNode } from "react";
import { Label, View, isWeb, styled, useTheme } from "tamagui";

import { platformAccessibilityProps } from "../accessibility.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { useVoice } from "../../voice/Voice.js";

import { Picker } from "./nativePicker.js";
import { FieldError } from "./FieldError.js";

const StyledNativeFrame = styled(View, {
  name: "SelectFieldNativeFrame",

  // The native picker's field chrome: the same field treatment the
  // web native <select> carries inline (below) and the text-field
  // family carries through its styled inputs — $fieldBackground
  // fill, a $textMuted border (the input boundary that holds ≥3:1
  // against page and surface in every brand and mode; $borderColor
  // fell to 1.94–2.29:1 in dark mode), md radius, 44px minimum.
  backgroundColor: "$fieldBackground",
  borderWidth: 1,
  borderColor: "$textMuted",
  borderRadius: "$radiusMd",
  minHeight: 44,
  justifyContent: "center",

  variants: {
    error: { true: { borderColor: "$danger" } },
  } as const,
});

const themeColor = (token: { val?: unknown } | undefined, fallback: string): string =>
  typeof token?.val === "string" ? token.val : fallback;

export type SelectOption = { value: string; label: string };

export type SelectFieldProps = {
  /** Label rendered above the select. */
  label?: string;
  /** The choices in the dropdown, each a value plus its display label. */
  options: SelectOption[];
  /** The currently selected option's value. Controlled — update it from `onValueChange`. */
  value?: string;
  /** Called with the newly chosen option's value when the selection changes. */
  onValueChange?: (value: string) => void;
  /** Text shown in the field before any option is chosen. */
  placeholder?: string;
  /** Validation error for the field, rendered below it through the shared FieldError. */
  error?: string;
  /** When true, the select is inert and dimmed; the value cannot change. */
  disabled?: boolean;
  /** Element id for the select; its label and error wiring derive from it. */
  id?: string;
  /**
   * Grow to fill the row's remaining width (SearchField's `grow`
   * pattern): the field flexes within its row — a toolbar's
   * version picker beside a status badge, a field beside its
   * button in a FieldRow. On the grow path the control also
   * fills the root's height, so in a FieldRow (stretch
   * alignment, one common height) the field's box matches its
   * button exactly (#476). A growing select never renders
   * narrower than its own menu (the 200px the options enforce),
   * so in a wrapping row it drops to its own line instead of
   * crushing.
   */
  grow?: boolean;
};

/**
 * Labeled select, split by platform (#991, Stephen's 2026-12-03
 * direction, superseding the Tamagui custom overlay and its
 * touch-adapted bottom sheet):
 *
 * - Web renders a real native `<select>` element: the browser's
 *   own control positions and paints the options, on touch
 *   browsers as on desktop — no custom overlay, no sheet. The
 *   element carries the DS field treatment inline (the
 *   $fieldBackground fill, the $textMuted input boundary, md
 *   radius and field text size, the theme sans stack), resolved
 *   from the active theme, because a raw DOM element cannot take
 *   Tamagui style props.
 * - Native renders the platform picker from
 *   `@react-native-picker/picker` — Android's native spinner
 *   dropdown — inside the same field chrome.
 *
 * The semantic API is unchanged for host callers: same props,
 * same label association (`htmlFor` on web; the picker's label
 * routed through `platformAccessibilityProps` — native
 * `accessibilityLabel`, web `aria-label` — #237), error text
 * wired through `aria-describedby`/`aria-invalid` on web and the shared
 * FieldError below the control on both platforms, and a 44px
 * minimum target.
 */
export function SelectField({
  label,
  options,
  value,
  onValueChange,
  placeholder,
  error,
  disabled = false,
  id: idProp,
  grow = false,
}: SelectFieldProps) {
  const voice = useVoice();
  const theme = useTheme();
  const resolvedPlaceholder = placeholder ?? voice.selectField.placeholder;
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;
  const selectedValue = value ?? "";

  const handleChange = (next: string) => {
    if (disabled) {
      return;
    }
    onValueChange?.(next);
  };

  let control: ReactNode;
  if (isWeb) {
    const webSelectStyle: CSSProperties = {
      backgroundColor: themeColor(theme.fieldBackground, "#ffffff"),
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: error
        ? themeColor(theme.danger, "#b00020")
        : themeColor(theme.textMuted, "#6b7280"),
      borderRadius: "$radiusMd",
      paddingInline: tokens.spacing[3],
      minHeight: 44,
      height: grow ? "100%" : undefined,
      width: "100%",
      fontFamily: tokens.typography.fontFamily.sans,
      fontSize: tokens.typography.fontSize.md,
      color: themeColor(theme.color, "inherit"),
      opacity: disabled ? 0.5 : 1,
    };
    control = (
      <select
        id={id}
        value={selectedValue}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          handleChange(event.target.value);
        }}
        style={webSelectStyle}
      >
        {/* The placeholder is the empty-value option: a native
            select shows its first option when nothing is chosen,
            so the prompt must BE an option (disabled, so it can
            be displayed but not re-picked once a real value is
            chosen). It renders only while no value is selected —
            a caller that always passes a value never sees it. */}
        {selectedValue === "" ? (
          <option value="" disabled>
            {resolvedPlaceholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else {
    // This branch is native-only, where platformAccessibilityProps
    // passes accessibilityLabel through untouched, and resolvedLabel
    // is always a defined string (the voice fallback covers a missing
    // or blank label). The Picker's own prop type declares
    // accessibilityLabel?: string without | undefined, so under
    // exactOptionalPropertyTypes the helper's wider return type must
    // be narrowed to the defined-string shape it actually holds here.
    const resolvedLabel = label?.trim() ? label : voice.selectField.selectOptionLabel;
    control = (
      <StyledNativeFrame
        {...(grow ? { flex: 1 } : {})}
        error={!!error}
        opacity={disabled ? 0.5 : 1}
      >
        <Picker
          selectedValue={selectedValue}
          enabled={!disabled}
          mode="dropdown"
          {...(platformAccessibilityProps({ accessibilityLabel: resolvedLabel }) as {
            accessibilityLabel: string;
          })}
          onValueChange={(next) => {
            handleChange(next);
          }}
        >
          {/* Same empty-value placeholder option as web, so an
              unchosen field prompts instead of silently showing
              the first real option. */}
          {selectedValue === "" ? (
            <Picker.Item label={resolvedPlaceholder} value="" enabled={false} />
          ) : null}
          {options.map((option) => (
            <Picker.Item key={option.value} label={option.label} value={option.value} />
          ))}
        </Picker>
      </StyledNativeFrame>
    );
  }

  return (
    <Col gap="xs" {...(grow ? { grow: true, shrink: true, minWidth: 200 } : {})}>
      {label ? (
        <Label htmlFor={id} fontSize={tokens.typography.fontSize.sm}>
          {label}
        </Label>
      ) : null}
      {control}
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
