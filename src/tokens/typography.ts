/**
 * Typography tokens — finalized per the approved visual directions.
 * UI type (headings and body) is Raleway in every theme (#65); the
 * `serif` role remains for verse/reading text (the deliberate
 * exception — Memorize verse text gets its own family in #66).
 *
 * Every value is a plain serializable string or number; no functions.
 */
const fontFamily = {
  /**
   * Default UI font stack: Raleway first, platform system fonts as
   * fallbacks for surfaces that have not loaded/bundled Raleway yet.
   * Raleway is not a stock font on any platform: web surfaces load it
   * (Google Fonts — the Storybook preview-head does), and native apps
   * register the static per-weight faces named in `sansNativeFaces` /
   * `sansNativeAndroidFaces` below. Until an app registers them,
   * native falls back to its default sans and web falls along this
   * stack — the token contract is the names.
   */
  sans: "Raleway, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  /**
   * Single font name for React Native for the `sans` role. Native
   * `fontFamily` takes ONE font name — the CSS fallback list in `sans`
   * is invalid there.
   */
  sansNative: "UiSans",
  /**
   * iOS per-weight face names (weight → font name) for the `sans`
   * role: native apps register one STATIC font per DS weight under
   * these exact names, and Tamagui selects the face for a text's
   * weight instead of asking the platform to resolve the weight
   * numerically (see resolveFontFamily in tamagui.config).
   *
   * Why static faces, not one variable font: the bundled Raleway
   * variable font's own default instance is its Thin (100) weight,
   * so every DS weight asked the platform to instantiate the
   * variable font at a non-default weight — and Android's numeric
   * resolution of the medium (500) weight proved nondeterministic
   * across app launches, rendering the same medium text (the public
   * frame's sign-in and footer links) in two different weights from
   * launch to launch (#326). A static face can only render its own
   * weight, so face selection is deterministic by construction.
   *
   * Why the family is named "UiSans", not "Raleway": the bundled
   * faces are static instances of Raleway — modified versions of
   * the font — and Raleway's OFL license reserves "Raleway" as a
   * Reserved Font Name, which a modified version may not use (see
   * apps/storybook-native/assets/fonts/OFL-Raleway.txt). The instances
   * are therefore renamed UiSans with their glyphs unchanged; web
   * keeps loading the unmodified Raleway under its own name.
   *
   * The `normal`/`bold` entries cover React Native's fontWeight
   * keywords: Tamagui's native face lookup keys on the style's
   * fontWeight value, and a keyword can reach it unnormalized
   * (the DS's own stories pass fontWeight="bold"), where a miss
   * would leave the platform to resolve the keyword against the
   * regular face — the numeric-resolution failure this
   * registration exists to remove.
   */
  sansNativeFaces: {
    "400": "UiSans",
    "500": "UiSans-Medium",
    "600": "UiSans-SemiBold",
    "700": "UiSans-Bold",
    normal: "UiSans",
    bold: "UiSans-Bold",
  },
  /**
   * Single font name for React Native on Android for the `sans` role:
   * the same registered "UiSans" family as iOS. (The previous
   * per-brand generics existed because Georgia / Avenir Next could
   * not be bundled by the apps; the Raleway static instances are
   * bundled deliberately under their renamed family, so the
   * Android role names it too.)
   */
  sansNativeAndroid: "UiSans",
  /**
   * Android per-weight face names for the `sans` role: the same
   * static faces as iOS (see `sansNativeFaces` for why). Android
   * registrations carried no named faces until #326 — numeric weight
   * resolution against the variable font is exactly what flipped.
   */
  sansNativeAndroidFaces: {
    "400": "UiSans",
    "500": "UiSans-Medium",
    "600": "UiSans-SemiBold",
    "700": "UiSans-Bold",
    normal: "UiSans",
    bold: "UiSans-Bold",
  },
  /** Serif stack for display titles and verse/reading text (system serif). */
  serif: "Georgia, 'Times New Roman', serif",
  /**
   * Verse/reading-text stack: the family `VerseText` and the Text
   * `verse` variant render in, resolved through the registered
   * Tamagui `verse` font (see tamagui.config). The base role is the
   * serif stack; a theme may override it in its own tokens — Quiet
   * Dawn (Memorize) sets Alegreya (#66) — so apps mark verse text
   * with the component/variant and never name a family themselves.
   */
  verse: "Georgia, 'Times New Roman', serif",
  /** Single font name for React Native for the `verse` role. */
  verseNative: "Georgia",
  /** Single font name for React Native on Android for the `verse` role. */
  verseNativeAndroid: "serif",
  /**
   * Display/title stack (#851): the family the title-bearing Text
   * variants (heading / title / formTitle / subheading / display)
   * render in, resolved through the registered Tamagui `display`
   * font (see tamagui.config). The base role mirrors the `sans`
   * stack, so a theme that declares no display override keeps
   * today's sans titles; Warm Harvest (Eciperay) overrides it to
   * the serif stack — the design brief's serif display type for
   * page and recipe titles. Apps mark titles with the Text
   * variants and never name a family themselves.
   */
  display:
    "Raleway, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  /** Single font name for React Native for the `display` role (mirrors `sansNative` in the base role). */
  displayNative: "UiSans",
  /** iOS per-weight face names for the `display` role (the static UiSans faces, as `sansNativeFaces`). */
  displayNativeFaces: {
    "400": "UiSans",
    "500": "UiSans-Medium",
    "600": "UiSans-SemiBold",
    "700": "UiSans-Bold",
    normal: "UiSans",
    bold: "UiSans-Bold",
  },
  /** Single font name for React Native on Android for the `display` role (mirrors `sansNativeAndroid`). */
  displayNativeAndroid: "UiSans",
  /** Android per-weight face names for the `display` role (the static UiSans faces, as `sansNativeAndroidFaces`). */
  displayNativeAndroidFaces: {
    "400": "UiSans",
    "500": "UiSans-Medium",
    "600": "UiSans-SemiBold",
    "700": "UiSans-Bold",
    normal: "UiSans",
    bold: "UiSans-Bold",
  },
  /** Monospace stack for code / tabular content. */
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as const;

/** Type scale in px. */
const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
} as const;

/** Font weights. */
const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

/**
 * Font weights for the `display` role — the steps the title-bearing
 * Text variants (heading / title / formTitle / display at the `bold`
 * step, subheading at the `semibold` step) resolve to. The variants
 * reference the registered `display` font's weight scale, and the
 * registration builds that scale from these values (see
 * tamagui.config), so a theme carries its title weights here rather
 * than in a component. The base role carries the standard steps —
 * identical to `fontWeight` — so a theme that declares no display
 * weight override keeps today's title weights; Warm Harvest
 * overrides the two title steps down to the medium step (its
 * Georgia serif ships only regular/bold faces, and Stephen called
 * the serif titles too heavy at the standard steps, 2026-11-25).
 */
const displayFontWeight = {
  semibold: 600,
  bold: 700,
} as const;

/** Line heights (unitless multipliers). */
const lineHeight = {
  tight: 1.25,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const typography = { fontFamily, fontSize, fontWeight, displayFontWeight, lineHeight } as const;
