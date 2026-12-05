/* eslint-disable test-colocation/exact-base-name -- this file is the alphabetically first source in src/themes, so the test-colocation rule's companion scan reports the aggregate theme contract tests colocated in this directory (displayFont, fieldBackground, masteryAccent, themeBackgrounds, themeFonts, verseFont) against it; each is a deliberate multi-theme test carrying its own reasoned disable in its header */
import { tokens, type Tokens } from "../tokens/index.js";

import { warmHarvestTagColors, warmHarvestTagColorShades } from "./tagColors.js";

/**
 * Semantic color roles derived from the raw token ramps. Components should
 * reference these (via a theme), never raw ramp values, so a theme override
 * only has to remap semantics.
 */
const semantic = {
  background: tokens.colors.gray.gray1,
  surface: "#ffffff",
  text: tokens.colors.gray.gray10,
  textMuted: tokens.colors.gray.gray6,
  border: tokens.colors.gray.gray3,
  primary: tokens.colors.primary.primary7,
  primaryHover: tokens.colors.primary.primary8,
  primaryActive: tokens.colors.primary.primary9,
  onPrimary: "#ffffff",
  /**
   * Footer surface (#857): the BigFooter's background. Stephen's
   * rule: the footer background matches the button color on the
   * design brief — the primary (button) fill — so this role tracks
   * `primary` per theme and BigFooter consumes this role instead
   * of reaching for the raw primary token.
   */
  footerBackground: tokens.colors.primary.primary7,
  /**
   * Field fill (#971): the background of the text-field family
   * (TextField, TextAreaField, SearchField, SelectField,
   * NumberStepper, AutocompletePicker's frame). Stephen's ruling:
   * fields carry a fill of their own — white in light mode — so a
   * field never takes the page's surface color (on Warm Harvest
   * the fields filled with $surface, the exact cream the auth
   * pages paint, and read as transparent). Dark mode gets the
   * corresponding distinct fill in buildTamaguiThemes (a gray
   * step lighter than the dark surface). Like footerBackground,
   * components consume this role instead of a raw color.
   */
  fieldBackground: "#ffffff",
  /** Light tint of primary for subtle backgrounds (badges, alerts). */
  primarySubtle: tokens.colors.primary.primary2,
  /**
   * ProgressBar track (the unfilled "second color"). Defaults to the
   * primarySubtle tint; a theme may override it without touching the
   * other primarySubtle consumers (badges, alerts, avatars) — Quiet
   * Dawn light overrides it to a light gray (#94). Dark themes keep
   * the primarySubtle tint (see buildTamaguiThemes).
   */
  progressTrack: tokens.colors.primary.primary2,
  /** Dark primary for text on light backgrounds. */
  primaryEmphasis: tokens.colors.primary.primary8,
  /** Link foreground on light backgrounds/surfaces (AA as text). */
  link: tokens.colors.primary.primary8,
  /** Link foreground in dark themes: a lightened step that keeps AA contrast on the dark background/surface. */
  linkDark: tokens.colors.primary.primary5,
  /** Secondary brand accent (per-theme: sage for Eciperay, gold for Memorize). */
  accent: tokens.colors.primary.primary5,
  success: tokens.colors.success.success6,
  warning: tokens.colors.warning.warning6,
  danger: tokens.colors.danger.danger6,
  /** Error/validation text foreground on light backgrounds (AA as text). */
  errorText: tokens.colors.danger.danger7,
  /** Error text in dark themes: a lightened danger step that keeps AA contrast on the dark background/surface. */
  errorTextDark: tokens.colors.danger.danger5,
} as const;

/**
 * The base (brand-neutral) theme. Per-app themes extend this and override
 * only what differs — typically the primary ramp and font family.
 */
export const baseTheme = {
  tokens: tokens satisfies Tokens,
  semantic,
  // Named tag colors (#207): the brand-neutral default is the legacy
  // palette itself (the Warm Harvest values); brand themes override
  // with their own shades of the same names.
  tagColors: warmHarvestTagColors,
  tagColorShades: warmHarvestTagColorShades,
} as const;

export type Theme = typeof baseTheme;
/** Widened semantic color roles (no literal types) so themes can override values. */
export type SemanticColors = { [K in keyof typeof semantic]: string };
