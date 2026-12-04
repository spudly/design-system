import { useId } from "react";
import { Adapt, Label, Select as TamaguiSelect, Sheet, styled } from "tamagui";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";
import { Text } from "../data/Text.js";
import { useVoice } from "../../voice/index.js";

import { FieldError } from "./FieldError.js";

const StyledTrigger = styled(TamaguiSelect.Trigger, {
  name: "SelectFieldTrigger",

  backgroundColor: "$fieldBackground",
  borderWidth: 1,
  // Input boundary: $textMuted holds ≥3:1 against page and surface in every
  // brand and mode; $borderColor fell to 1.94–2.29:1 in dark mode.
  borderColor: "$textMuted",
  borderRadius: tokens.radii.md,
  paddingHorizontal: tokens.spacing[3],
  minHeight: 44,
  justifyContent: "space-between",

  variants: {
    error: {
      true: {
        borderColor: "$danger",
      },
    },
  } as const,
});

const StyledValue = styled(TamaguiSelect.Value, {
  name: "SelectFieldValue",

  // The umbrella Select skin sizes its text frames with bare token names
  // (its "md" size variant sets fontSize: "sm"). This package's fonts key
  // their size scale by number (1–8), so the name never resolves and
  // reaches the native text view as a string; Android's view manager
  // throws ClassCastException (String -> Double) for fontSize and the app
  // crashes on mount (spudly/eciperay#150). Pin the numeric size — and pin
  // the shared field-value size, tokens.typography.fontSize.md: every
  // field component (TextField, SearchField, TextAreaField, SelectField)
  // renders its entered/selected text at md, so filter bars that mix them
  // (RecipesPage) cannot drift apart (design-system#67).
  // The skin's sm is deliberately NOT used here. Labels stay sm.
  fontSize: tokens.typography.fontSize.md,
});

const StyledSheetContainer = styled(Sheet.Container, {
  name: "SelectFieldSheetContainer",

  // The touch sheet's surface (#991): in Tamagui v3 the sheet's
  // panel IS this container — it carries the frame sizing the sheet
  // measures, and without it the adapted options render inside a
  // transparent, unsized sheet: bare unpositioned text spilling over
  // the page on touch-capable web (where Adapt platform="touch" is
  // active) and native alike. The surface treatment mirrors the
  // floating panel the non-touch path gets from the select skin and
  // the Dropdown shell's content: $surface fill, a border, and the
  // large radius on the corners that meet the screen edge.
  backgroundColor: "$surface",
  borderWidth: 1,
  borderColor: "$borderColor",
  borderTopLeftRadius: tokens.radii.lg,
  borderTopRightRadius: tokens.radii.lg,
  padding: tokens.spacing[2],
});

const StyledItemText = styled(TamaguiSelect.ItemText, {
  name: "SelectFieldItemText",

  // Same bare-name fontSize leak and shared field-value size as
  // StyledValue — see the note there.
  fontSize: tokens.typography.fontSize.md,
});

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectFieldProps = {
  label?: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  error?: string;
  /** When true, the select is inert and dimmed; the value cannot change. */
  disabled?: boolean;
  id?: string;
  /**
   * Grow to fill the row's remaining width (SearchField's `grow`
   * pattern): the field flexes within its row — a toolbar's
   * version picker beside a status badge, a field beside its
   * button in a FieldRow. On the grow path the trigger also
   * fills the root's height, so in a FieldRow (stretch
   * alignment, one common height) the field's box matches its
   * button exactly (#476). A growing select never renders
   * narrower than its own menu (the 200px the options viewport
   * enforces), so in a wrapping row it drops to its own line
   * instead of crushing.
   */
  grow?: boolean;
};

/**
 * Labeled select. On touch devices the options open in a bottom sheet (via
 * Tamagui Adapt); elsewhere they render in a popover. Associates the label
 * via `htmlFor`, wires error text through `aria-describedby`/`aria-invalid`,
 * and enforces a 44px minimum target.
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
  const resolvedPlaceholder = placeholder ?? voice.selectField.placeholder;
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;

  return (
    <Col gap="xs" {...(grow ? { grow: true, shrink: true, minWidth: 200 } : {})}>
      {label ? (
        <Label htmlFor={id} fontSize={tokens.typography.fontSize.sm}>
          {label}
        </Label>
      ) : null}
      {/* The Tamagui Select root's props carry no `disabled` in this
          version; inertness comes from the disabled trigger below
          (which cannot open the sheet/popover) plus the change guard. */}
      <TamaguiSelect
        value={value ?? ""}
        onValueChange={(v) => {
          if (disabled) {
            return;
          }
          onValueChange?.(v);
        }}
        zIndex={200_000}
      >
        <StyledTrigger
          {...(grow ? { flex: 1 } : {})}
          id={id}
          disabled={disabled}
          opacity={disabled ? 0.5 : 1}
          aria-disabled={disabled || undefined}
          error={!!error}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        >
          {/* Bare-name instance fontFamily, as in Text (#69): the
              form that makes Tamagui emit the font-context class;
              without it the selected value inherited the page's
              default family while the field's label (a fonted
              Label) rendered in the theme stack. */}
          <StyledValue placeholder={resolvedPlaceholder} fontFamily="body" />
          <Text style={{ color: "$textMuted" }}>▾</Text>
        </StyledTrigger>

        <Adapt platform="touch">
          <Sheet
            modal
            dismissOnSnapToBottom
            snapPointsMode="fit"
            aria-label={label?.trim() ? label : voice.selectField.selectOptionLabel}
          >
            <Sheet.Overlay />
            <StyledSheetContainer>
              <Sheet.ScrollView>
                <Adapt.Contents />
              </Sheet.ScrollView>
            </StyledSheetContainer>
          </Sheet>
        </Adapt>

        <TamaguiSelect.Content>
          <TamaguiSelect.Viewport minWidth={200}>
            {options.map((option) => (
              <TamaguiSelect.Item key={option.value} value={option.value}>
                <StyledItemText fontFamily="body">{option.label}</StyledItemText>
                {/* eslint-disable-next-line design-system/no-margin-spacing -- #209 exemption: the auto left margin aligns the check indicator at the end of the item row — alignment within a row, not space between items — so it stays a margin by design. */}
                <TamaguiSelect.ItemIndicator marginLeft="auto">
                  <Text style={{ color: "$primary" }}>✓</Text>
                </TamaguiSelect.ItemIndicator>
              </TamaguiSelect.Item>
            ))}
          </TamaguiSelect.Viewport>
        </TamaguiSelect.Content>
      </TamaguiSelect>
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
