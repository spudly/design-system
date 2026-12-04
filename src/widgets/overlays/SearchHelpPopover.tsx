import { useState } from "react";
import { Adapt, Popover, Sheet, styled } from "tamagui";

import { HelpIcon } from "../../icons/HelpIcon.js";
import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";

/**
 * One help entry (#699): a syntax token (or phrase pattern) and
 * what it does, both supplied by the host as DATA. The widget
 * bakes in no search language — no qualifier names, operators,
 * or app concepts — so any searchable catalog can describe its
 * own syntax through this shape.
 */
export type SearchHelpEntry = {
  /** The syntax example, rendered in the mono treatment (e.g. a qualifier or operator form). */
  syntax: string;
  /** What the syntax does, in the host's words. */
  description: string;
};

/** The host-supplied help content block (#699), shared by the
 * popover and the catalog surfaces that pass it through. */
export type SearchHelpContent = {
  /** The trigger's visible label (e.g. "Search syntax"). It is
   * also the trigger's accessible name. */
  label: string;
  /** The panel's title. */
  title: string;
  /** Optional lead-in line under the title. */
  intro?: string;
  /** The syntax entries, in display order. */
  entries: SearchHelpEntry[];
};

export type SearchHelpPopoverProps = SearchHelpContent & {
  /** Controlled open state. Omit to let the popover manage its
   * own state; `onOpenChange` reports changes either way. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Called with the next open state whenever it changes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * The trigger's form (#973): "button" (default) is the labeled
   * Button trigger for standalone placement beside a field;
   * "icon" is the in-field form — a compact icon-only pressable
   * (28px wide, 44px tall, matching SearchField's clear control
   * so the field's trailing icons sit close together) carrying
   * the help glyph, for SearchField's trailing slot
   * (the password field's eye-toggle pattern). Both forms carry
   * the content's `label` as their accessible name.
   */
  trigger?: "button" | "icon";
  /** Disables the trigger (the in-field form follows its
   * field's disabled state, like SearchField's clear control). */
  disabled?: boolean;
};

const StyledContent = styled(Popover.Content, {
  name: "SearchHelpPopoverContent",

  backgroundColor: "$surface",
  borderWidth: 1,
  borderColor: "$borderColor",
  borderRadius: tokens.radii.lg,
  padding: tokens.spacing[4],
  maxWidth: 360,
  shadowColor: tokens.shadows.md.shadowColor,
  shadowOffset: tokens.shadows.md.shadowOffset,
  shadowOpacity: tokens.shadows.md.shadowOpacity,
  shadowRadius: tokens.shadows.md.shadowRadius,
});

const StyledSheetContainer = styled(Sheet.Container, {
  name: "SearchHelpPopoverSheetContainer",

  // The touch sheet's surface (#995): in Tamagui v3 the sheet's
  // panel IS this container — it carries the frame sizing the sheet
  // measures, and without it the adapted help content renders inside
  // a transparent, unsized sheet: bare unpositioned text spilling over
  // the page on touch-capable web (where Adapt platform="touch" is
  // active) and native alike. The surface treatment mirrors the
  // floating panel the non-touch path gets from StyledContent above
  // and the SelectField sheet container (#991): $surface fill, a
  // border, and the large radius on the corners that meet the screen
  // edge. No padding here — StyledContent carries the panel's own
  // padding on both paths.
  backgroundColor: "$surface",
  borderWidth: 1,
  borderColor: "$borderColor",
  borderTopLeftRadius: tokens.radii.lg,
  borderTopRightRadius: tokens.radii.lg,
});

/**
 * The search-help popover (#699, Stephen-approved plan, trigger
 * form (a)): a Button trigger — the help glyph from Button's
 * icon slot plus the host-supplied label — opening a Tamagui
 * Popover. The #973 in-field form (`trigger="icon"`) renders
 * the same popover from a 28×44px icon-only pressable instead, for
 * SearchField's trailing slot. The panel is a Tamagui
 * Popover that lists the host's search-syntax entries as a
 * definition-style list (mono syntax token, then its
 * description). Built on the same Popover pattern as Dropdown:
 * anchored to the trigger, flip/shift at viewport edges, and on
 * touch it adapts to a bottom Sheet (the SelectField Adapt
 * pattern) so the entries stay readable on a phone. The widget
 * owns ALL of its styling; hosts and views pass data only.
 */
export function SearchHelpPopover({
  label,
  title,
  intro,
  entries,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger = "button",
  disabled = false,
}: SearchHelpPopoverProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = openProp ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      placement="bottom-start"
      allowFlip
      stayInFrame={{ padding: tokens.spacing[2] }}
    >
      <Popover.Trigger asChild disablePressTrigger>
        {trigger === "icon" ? (
          <Row
            middle
            center
            width={28}
            minWidth={28}
            minHeight={44}
            onPress={disabled ? undefined : () => {
              setOpen(!open);
            }}
            {...platformAccessibilityProps({
              accessibilityRole: "button",
              accessibilityLabel: label,
              accessibilityState: { disabled, expanded: open },
            })}
          >
            <HelpIcon size={20} />
          </Row>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            icon="help"
            accessibilityLabel={label}
            aria-expanded={open}
            aria-haspopup="dialog"
            disabled={disabled}
            onPress={() => {
              setOpen(!open);
            }}
          >
            {label}
          </Button>
        )}
      </Popover.Trigger>
      <Adapt platform="touch">
        <Sheet modal dismissOnSnapToBottom snapPointsMode="fit" aria-label={title}>
          <Sheet.Overlay />
          <StyledSheetContainer>
            <Sheet.ScrollView>
              <Adapt.Contents />
            </Sheet.ScrollView>
          </StyledSheetContainer>
        </Sheet>
      </Adapt>
      <StyledContent
        onCloseAutoFocus={false}
        {...platformAccessibilityProps({ accessibilityLabel: title })}
      >
        <Col gap="m">
          <Text variant="subheading">{title}</Text>
          {intro ? <Text variant="hint">{intro}</Text> : null}
          <Col gap="s">
            {entries.map((entry) => (
              <Row key={entry.syntax} gap="m" top>
                <Text
                  fontFamily={tokens.typography.fontFamily.mono}
                  fontSize={tokens.typography.fontSize.sm}
                  fontWeight={tokens.typography.fontWeight.semibold}
                  flexShrink={0}
                >
                  {entry.syntax}
                </Text>
                <Text fontSize={tokens.typography.fontSize.sm} flex={1}>
                  {entry.description}
                </Text>
              </Row>
            ))}
          </Col>
        </Col>
      </StyledContent>
    </Popover>
  );
}
