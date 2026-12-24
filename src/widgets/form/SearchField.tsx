/* eslint-disable max-lines -- single cohesive form-field component (props, styles, render in one definition); splitting it would scatter one component across files (#902 T4) */
import { forwardRef, useId } from "react";
import type { ForwardedRef, ReactNode } from "react";
import { Input as TamaguiInput, XStack, isWeb, styled, useTheme } from "tamagui";
import type { GetProps, TamaguiElement } from "tamagui";

import { CloseIcon } from "../../icons/CloseIcon.js";
import { SearchIcon } from "../../icons/SearchIcon.js";
import { Row } from "../layout/Row.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import {
  SearchHelpPopover,
  type SearchHelpContent,
} from "../overlays/SearchHelpPopover.js";
import type { useImeCompositionGuard } from "../../views/shared/useImeCompositionGuard.js";

import { FieldShell } from "./FieldShell.js";
import { FieldError } from "./FieldError.js";

/**
 * The ⌕ glyph must NOT get an explicit lineHeight. It previously received
 * one equal to its font size (36), on the theory that web needed a "36px"
 * string (a unitless 36 is read by CSS as a multiplier — a 1296px line
 * box) while React Native "takes the plain number". The native half of
 * that theory was wrong: an on-device uiautomator dump for
 * spudly/eciperay#162 (Pixel 8a, Android) shows the glyph's host view and
 * this field's container stretched to the full content height (1826px,
 * clipped at the region's bottom edge), with every sibling control and
 * the recipe list missing from the layout — Tamagui's style engine
 * resolves the numeric lineHeight the same multiplying way on native.
 * With no lineHeight prop the glyph takes the font's line height
 * (size × 1.5), and it renders inside GlyphBox — a fixed-height
 * clipping box — so a mis-measured glyph can never again grow the
 * field, while the row itself keeps a minHeight so a caller-sized
 * input (SearchField forwards input props via ...rest) can still
 * grow it.
 *
 * The glyph's SIZE is also capped by that box (spudly/design-system#45):
 * at 36px its natural line box is ~54px — taller than the 44px glyph
 * box — so the box centered the oversized line box, not the glyph ink,
 * and on Android the ink rode visibly above center. Shrinking the
 * character to 24px (line box ~36px, fits the box) was tried next and
 * was STILL off-center (Stephen, on-device check, 2026-10-22): the ⌕
 * character's ink is not centered inside its own em box at any size,
 * and Android's fallback font for the codepoint shifts it further —
 * no font size centers asymmetric ink. The search icon is therefore
 * no longer a text glyph at all: SearchGlyph below renders the
 * registry's Feather SearchIcon (drawn SVG geometry) inside the
 * 24px box, so the flex centering of GlyphBox centers the icon
 * by construction, identically on web and native. Do not reintroduce
 * a text glyph for this icon, and do not "fix" centering with an
 * explicit lineHeight — that is the explosion above.
 */

/**
 * The field's bordered container. This root KEEPS a styled
 * surface (#746, Option B exception — recorded for the
 * tranche-9 ESLint allowlist): the focus ring belongs on the
 * whole field, not the inner input (whose own outline is
 * suppressed), and Tamagui exposes pseudo-style props
 * (focus-within) only inside styled() configs — a plain
 * function component cannot express the ring. Everything the
 * subset can say is restated here in the styled config; the
 * asymmetric horizontal padding (12px leading, 4px trailing —
 * the trailing icon cluster carries its own compact targets)
 * and the grow path's height fill stay as before.
 */
const StyledContainer = styled(XStack, {
  name: "SearchField",

  backgroundColor: "$fieldBackground",
  borderWidth: 1,
  // $textMuted, not $borderColor: input boundaries need ≥3:1 against
  // adjacent colors (WCAG 1.4.11) in both modes — see TextField.
  borderColor: "$textMuted",
  borderRadius: "$radiusMd",
  paddingLeft: tokens.spacing[3],
  paddingRight: tokens.spacing[1],
  // minHeight, deliberately not a fixed height: the row must stay
  // able to grow for a caller-sized input (props forward via ...rest).
  // What must never grow it is the glyph — that is capped separately
  // by GlyphBox below (on Android this container reached 1826px
  // when the glyph's line box exploded; see the note at the top).
  minHeight: 44,
  alignItems: "center",
  gap: tokens.spacing[2],
  // The focus ring belongs on the whole field, not the inner input (whose
  // own outline is suppressed below): when anything inside is focused, the
  // container shows the ring. Tamagui v3 condition clauses in the value.
  outlineWidth: "0px focus-within:2px",
  outlineStyle: "none focus-within:solid",
  outlineColor: "$link",
  outlineOffset: 2,

  variants: {
    // Embedded (#805): the caller's field frame owns the border,
    // background, and focus ring, so the container renders none
    // of its own.
    // Error state (#804): the container's border takes the
    // danger color, the same error border TextField's styled
    // input carries. The embedded form renders no border of its
    // own, so an embedded field's error border is its frame's
    // owner's concern (AutocompletePicker renders its own error
    // Alert below the frame instead).
    error: {
      true: {
        borderColor: "$danger",
      },
    },
    embedded: {
      true: {
        borderWidth: 0,
        backgroundColor: "transparent",
        paddingLeft: 0,
        paddingRight: 0,
        outlineWidth: "0px",
        outlineStyle: "none",
      },
    },
  },
});

/**
 * The glyph's own box (#746, Option B): fixed height + hidden
 * overflow. If the glyph's measurement ever explodes again, it
 * clips inside this 44px box instead of stretching the row
 * (eciperay#162). The never-shrink rule rides the style
 * channel — Row's shrink prop only adds shrink, it cannot
 * pin 0.
 */
function GlyphBox({ children }: { children: ReactNode }) {
  return (
    <Row middle center height={44} overflow="hidden" style={{ flexShrink: 0 }}>
      {children}
    </Row>
  );
}

/**
 * The search icon (#1066 review round): the field renders the
 * SAME glyph as the AppTopBar's collapsed search trigger — the
 * registry's Feather SearchIcon — so the icon that opens the
 * search and the icon inside the field are one icon, not two
 * look-alikes. It replaces the hand-drawn shapes glyph this
 * file used before (#45): the Feather icon is likewise drawn
 * geometry (SVG, not a text glyph), so the #45 centering
 * property holds — GlyphBox's flex centering centers the icon
 * itself, identically on web and native. The stroke ink is the
 * muted role resolved through the active theme (SVG strokes do
 * not resolve theme token strings), with the same gray
 * fallback AppTopBar's nav glyphs use.
 */
function SearchGlyph() {
  const theme = useTheme();
  const variable = theme.textMuted as { val?: unknown } | undefined;
  const ink = typeof variable?.val === "string" ? variable.val : tokens.colors.gray.gray10;
  return <SearchIcon size={24} color={ink} />;
}

const StyledInput = styled(TamaguiInput, {
  name: "SearchFieldInput",

  flex: 1,
  borderWidth: 0,
  // The umbrella Input skin's default size variant sets borderRadius to
  // the bare token name "md"; this package's radius scale is keyed by
  // number, so the unresolved string is expanded into the native text
  // input's four corner radii and Android throws ClassCastException
  // (String -> Double) when the input mounts (spudly/eciperay#150). The
  // input is borderless by design — the container owns the visible
  // radius — so pin the numeric zero here rather than relying on every
  // app wrapper to pin it (the eciperay wrappers do, as a stopgap).
  borderRadius: tokens.radii.zero,
  backgroundColor: "transparent",
  paddingHorizontal: 0,
  fontSize: tokens.typography.fontSize.md,
  color: "$color",
  // No ring on the input itself — the container carries it (focus-within).
  outlineWidth: 0,
  outlineStyle: "none",
});

type StyledInputProps = GetProps<typeof StyledInput>;

export type SearchFieldProps = Omit<StyledInputProps, "value" | "onChangeText"> & {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  id?: string;
  /** Grow to fill the remaining width of a row the field sits in
   * (an inline search row beside a button — #119): the field's root
   * takes flex: 1 so the row's other children keep their natural
   * width. On the grow path the bordered container also fills the
   * root's height (flex: 1, no-label case), so in a FieldRow —
   * whose stretch alignment sets one common height — the field's
   * box matches its button exactly (#476); the 44px glyph box
   * inside stays 44 and centered. Off by default; a standalone
   * field sizes as before. */
  grow?: boolean;
  /** Borderless form for embedding inside a bordered field frame
   * owned by the caller (AutocompletePicker's in-field chips
   * frame, #805): the container drops its own border, background,
   * horizontal padding, and focus ring — the caller's frame owns
   * all four — and the field flexes to share the frame's row with
   * whatever else the frame holds. Used by the picker and by
   * AppTopBar's expanded mobile search (whose overlay owns the
   * surface, so the field renders outline-free there, #1066
   * review round); every other consumer renders the standalone
   * bordered field. */
  embedded?: boolean;
  /**
   * Validation error (#804): rendered below the field through
   * the shared FieldError (an Alert), wired to the input with
   * `aria-invalid` / `aria-describedby` at `${id}-error`, and
   * the container's border takes the error treatment.
   */
  error?: string;
  /**
   * Optional search-syntax help (#973): when supplied, the
   * field renders a trailing help affordance INSIDE the field
   * on its right side — a compact icon button (28px wide,
   * 44px tall) directly beside the clear control in the
   * field's tight trailing cluster, the password field's
   * eye-toggle pattern — opening
   * the SearchHelpPopover with this content. The content is
   * caller data, like the rest of the field's copy; when
   * absent, no trigger renders and the field is exactly as
   * before.
   */
  searchHelp?: SearchHelpContent;
};

/**
 * Search input with a leading search icon (the registry's Feather
 * SearchIcon — drawn SVG geometry, not a text
 * glyph — see the note at the top of this file) and a clear button —
 * its icon is likewise a drawn shapes/SVG glyph (the Feather x,
 * CloseIcon at 20px, matched to the help trigger's HelpIcon beside
 * it; the × text glyph it replaced read too small and unevenly
 * spaced next to that icon, #973 rework) — that appears
 * when there is a value. The clear button is a real button with
 * `accessibilityLabel="Clear search"` and a 28×44px touch target
 * (28px wide so the trailing clear + help icons sit visually
 * close together — their centers land 28px apart with no gap
 * between their boxes — while the 44px height and a width
 * above the 24px WCAG minimum keep the target usable). An optional
 * visible `label` is associated via `htmlFor`.
 *
 * `disabled` disables the whole field, clear button included: the
 * input takes the prop as before, and the clear button drops its
 * press handler entirely and reports the disabled state through
 * the platform translator (the ListItem disabled treatment) — a
 * disabled field's text cannot be cleared out from under its
 * owner. The component forwards a ref to the inner input, so a
 * caller that must move focus back to the field — the
 * AutocompletePicker after a selection unmounts the focused
 * result row — can do so through the input's own `focus()`.
 *
 * The keyboard action key is a Search action by default
 * (#994): `enterKeyHint="search"` on web, `returnKeyType=
 * "search"` on native — a caller-supplied value in either
 * vocabulary overrides the default.
 */
type SearchFieldInputRest = Omit<
  SearchFieldProps,
  | "value"
  | "onChangeText"
  | "label"
  | "id"
  | "placeholder"
  | "grow"
  | "embedded"
  | "error"
  | "searchHelp"
  | "disabled"
  | "enterKeyHint"
  | "returnKeyType"
  | "onSubmitEditing"
  | "onCompositionStart"
  | "onCompositionEnd"
>;

type SearchFieldGuard = ReturnType<typeof useImeCompositionGuard>;

function SearchFieldBody({
  value,
  onChangeText,
  id,
  errorId,
  placeholder,
  grow,
  label,
  embedded,
  error,
  searchHelp,
  disabled,
  inputRef,
  inputProps,
  searchKeyboardProps,
  guard,
}: {
  value: string;
  onChangeText: (text: string) => void;
  id: string;
  errorId: string;
  placeholder?: string | undefined;
  grow: boolean;
  label?: string | undefined;
  embedded: boolean;
  error?: string | undefined;
  searchHelp?: SearchHelpContent | undefined;
  disabled: boolean;
  inputRef: ForwardedRef<TamaguiElement>;
  inputProps: SearchFieldInputRest;
  searchKeyboardProps: Pick<StyledInputProps, "enterKeyHint" | "returnKeyType">;
  guard: SearchFieldGuard;
}) {
  const { submitEditingProps, compositionProps } = guard;
  return (
    <>
      <StyledContainer
        error={!!error}
        {...(embedded ? { flex: 1, minWidth: 120, embedded: true } : {})}
        {...(grow && !label ? { flex: 1 } : {})}
      >
        <GlyphBox>
          <SearchGlyph />
        </GlyphBox>
        <StyledInput
          ref={inputRef}
          id={id}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
          {...searchKeyboardProps}
          {...submitEditingProps}
          {...compositionProps}
        />
        {value || searchHelp ? (
          // Tight trailing cluster (#973 rework, Stephen
          // 2026-12-03): the clear and help controls sit in
          // their own zero-gap row, each in a 28px-wide box
          // (44px tall), so the two 20px icons' centers land
          // 28px apart instead of 52px (two 44px boxes plus
          // the container's 8px gap) — visually close
          // together like a password field's trailing icons.
          <Row middle style={{ flexShrink: 0 }}>
            {value ? (
              <Row
                middle
                center
                width={28}
                minWidth={28}
                minHeight={44}
                onPress={
                  disabled
                    ? undefined
                    : () => {
                        onChangeText("");
                      }
                }
                {...platformAccessibilityProps({
                  accessibilityRole: "button",
                  accessibilityLabel: "Clear search",
                  accessibilityState: { disabled },
                })}
              >
                <CloseIcon size={20} />
              </Row>
            ) : null}
            {searchHelp ? (
              <SearchHelpPopover {...searchHelp} trigger="icon" disabled={disabled} />
            ) : null}
          </Row>
        ) : null}
      </StyledContainer>
      {error ? <FieldError error={error} id={errorId} /> : null}
    </>
  );
}

function SearchFieldImpl(
  {
    value,
    onChangeText,
    label,
    id: idProp,
    placeholder,
    grow = false,
    embedded = false,
    error,
    searchHelp,
    disabled = false,
    enterKeyHint,
    returnKeyType,
    onSubmitEditing,
    onCompositionStart,
    onCompositionEnd,
    ...rest
  }: SearchFieldProps,
  ref: ForwardedRef<TamaguiElement>,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;

  // Search keyboard semantics (#994): a search field must present
  // itself as one, or a mobile keyboard offers its generic
  // "next field" action instead of Search and Enter moves focus
  // instead of firing submit editing. The hint is named
  // `enterKeyHint` on web and `returnKeyType` on native, so —
  // following TextField's per-platform prop translation (#321) —
  // each platform gets only its own vocabulary, defaulting to
  // "search" on both. A caller-supplied value in either
  // vocabulary wins over the default on both platforms (the two
  // vocabularies share the "search" value), so an explicit
  // override is never silently dropped for naming the other
  // platform's prop. Unlike TextField's translations, no
  // undefined-filter is needed on the entries here: the
  // "search" default means the emitted value is always defined.
  const searchKeyboardProps = Object.fromEntries(
    Object.entries(
      isWeb
        ? { enterKeyHint: enterKeyHint ?? returnKeyType ?? "search" }
        : { returnKeyType: returnKeyType ?? enterKeyHint ?? "search" },
    ),
  ) as Pick<StyledInputProps, "enterKeyHint" | "returnKeyType">;

  return (
    <FieldShell
      label={label}
      id={id}
      grow={grow}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onSubmitEditing={onSubmitEditing}
    >
      {(guard) => (
        <SearchFieldBody
          value={value}
          onChangeText={onChangeText}
          id={id}
          errorId={errorId}
          placeholder={placeholder}
          grow={grow}
          label={label}
          embedded={embedded}
          error={error}
          searchHelp={searchHelp}
          disabled={disabled}
          inputRef={ref}
          inputProps={rest}
          searchKeyboardProps={searchKeyboardProps}
          guard={guard}
        />
      )}
    </FieldShell>
  );
}

export const SearchField = forwardRef<TamaguiElement, SearchFieldProps>(SearchFieldImpl);
