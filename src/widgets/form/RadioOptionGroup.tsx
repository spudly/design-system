import { useId } from "react";
import { RadioGroup as TamaguiRadioGroup, Label, styled } from "tamagui";
import type { GetProps } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";
import { Text } from "../data/Text.js";

import { FieldError } from "./FieldError.js";

const StyledItem = styled(TamaguiRadioGroup.Item, {
  name: "RadioItem",

  // 44px touch target; the 24px visual circle is centered inside.
  width: 44,
  height: 44,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "transparent",
  borderWidth: 0,
});

export type RadioOption = {
  value: string;
  label: string;
  description?: string;
};

type RadioGroupProps = GetProps<typeof TamaguiRadioGroup>;

export type RadioOptionGroupProps = Omit<
  RadioGroupProps,
  "value" | "onValueChange" | "children"
> & {
  /** Label rendered above the option group. */
  label?: string;
  /** The choices to render, each a value plus its label and optional description. */
  options: RadioOption[];
  /** The currently selected option's value. Controlled — update it from `onValueChange`. */
  value: string;
  /** Called with the newly selected option's value when an option is pressed. */
  onValueChange: (value: string) => void;
  /** Validation error for the group, rendered below it through the shared FieldError. */
  error?: string;
  /** When true, the whole group is inert and dimmed; no option can be selected. */
  disabled?: boolean;
  /** Element id for the radio group; its label and error wiring derive from it. */
  id?: string;
};

/**
 * Labeled radio group (Tamagui RadioGroup). Radiogroup semantics, arrow-key
 * navigation, and `aria-checked` come from the primitive. Each option is a
 * 44px touch target with a 24px visual circle, and the label selects the
 * option via `onPress` (Tamagui's `htmlFor` only focuses on native, it does
 * not select) with `aria-labelledby` for programmatic association. Option
 * selection is idempotent, so label presses never double-fire.
 */
function RadioOptionRow({
  opt,
  selected,
  disabled,
  optionLabelId,
  onValueChange,
}: {
  opt: RadioOption;
  selected: boolean;
  disabled: boolean;
  optionLabelId: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Row middle gap="s">
      <StyledItem value={opt.value} disabled={disabled} aria-labelledby={optionLabelId}>
        <Row
          middle
          center
          width={24}
          height={24}
          borderRadius={tokens.radii.full}
          borderWidth={2}
          // Selected chrome uses $link, the dark-aware interactive
          // role: $primary falls below the 3:1 state-indicator
          // minimum in dark mode (border 2.85:1 against the base
          // dark background), while $link holds ≥5:1 against both
          // the circle's $surface and the page background in every
          // brand and mode. The UNSELECTED border is $textMuted,
          // not $borderColor: as an input boundary it needs the
          // same ≥3:1 (WCAG 1.4.11) in both modes — see TextField.
          borderColor={selected ? "$link" : "$textMuted"}
          backgroundColor="$surface"
        >
          {/* The Indicator itself is the dot: Tamagui sizes the
              Indicator frame to 50% of the circle (10x10), so a
              fixed 12x12 child overflowed it from the top-left
              and rendered off-center. Its color is $link for the
              same reason as the border above: as $primary it sat
              at 2.41–2.92:1 against the dark $surface circle. */}
          <TamaguiRadioGroup.Indicator
            width={12}
            height={12}
            borderRadius={tokens.radii.full}
            backgroundColor="$link"
          />
        </Row>
      </StyledItem>
      <Col grow shrink gap="xs">
        <Label
          id={optionLabelId}
          onPress={
            disabled
              ? undefined
              : () => {
                  onValueChange(opt.value);
                }
          }
          fontSize={tokens.typography.fontSize.md}
        >
          {opt.label}
        </Label>
        {opt.description ? <Text variant="hint">{opt.description}</Text> : null}
      </Col>
    </Row>
  );
}

export function RadioOptionGroup({
  label,
  options,
  value,
  onValueChange,
  error,
  disabled = false,
  id: idProp,
  ...rest
}: RadioOptionGroupProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const groupLabelId = `${id}-label`;
  const errorId = `${id}-error`;

  return (
    <Col gap="xs">
      {label ? (
        <Text id={groupLabelId} variant="body">
          {label}
        </Text>
      ) : null}
      <TamaguiRadioGroup
        value={value}
        onValueChange={(next) => {
          if (disabled) {
            return;
          }
          onValueChange(next);
        }}
        disabled={disabled}
        opacity={disabled ? 0.5 : 1}
        aria-disabled={disabled || undefined}
        aria-labelledby={label ? groupLabelId : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        <Col gap="xs">
          {options.map((opt) => (
            <RadioOptionRow
              key={opt.value}
              opt={opt}
              selected={opt.value === value}
              disabled={disabled}
              optionLabelId={`${id}-option-${opt.value}`}
              onValueChange={onValueChange}
            />
          ))}
        </Col>
      </TamaguiRadioGroup>
      {error ? <FieldError error={error} id={errorId} /> : null}
    </Col>
  );
}
