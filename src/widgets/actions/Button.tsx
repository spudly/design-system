/* eslint-disable max-lines -- single cohesive component (variants, sizes, and states in one definition); splitting it would scatter one component across files (#902 T4) */
import { Children, forwardRef } from "react";
import type { ReactNode, Ref } from "react";
import { Anchor, Button as TamaguiButton, Text as TamaguiText, styled, useTheme, isWeb  } from "tamagui";
import type { GetProps, TamaguiElement } from "tamagui";

import { tokens } from "../../tokens/index.js";
import { iconsByName, type IconName } from "../../icons/iconRegistry.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { SkeletonBone } from "../feedback/SkeletonClock.js";
import { Spinner } from "../feedback/Spinner.js";
import { LINE_BOXES } from "../feedback/TextSkeleton.js";
import { useVariantGlyphInk } from "../useVariantGlyphInk.js";

/**
 * The button frame's styling: ONE config shared by the two frames
 * Button renders, so the forms are pixel-identical and cannot drift:
 *
 * - `StyledButton` (the button form): a Tamagui Button — renders a
 *   `<button>` element on web and a pressable on native; activation
 *   is the caller's `onPress` callback.
 * - `StyledLinkButton` (the href form, #248): a Tamagui Anchor with
 *   the same frame — renders a real `<a href>` on web; on native a
 *   press opens the href through the platform link path (Tamagui's
 *   Anchor calls Linking.openURL internally, so no DS component
 *   imports react-native — the root module graph must stay loadable
 *   in plain Node).
 */
const buttonFrameConfig = {
  // Base: theme-aware styling — uses $primary/$onPrimary from the active
  // Tamagui theme (e.g. terracotta for Eciperay Warm Harvest), not the raw
  // brand-neutral primary ramp.
  backgroundColor: "$primary",
  borderRadius: "$radiusMd",
  // Every filled variant carries a 1px border so the variants share
  // one geometry: the secondary variant's border is visible (#459),
  // the primary/danger borders are transparent — a borderless
  // primary next to a bordered secondary would render 2px smaller
  // in a ButtonRow. Ghost opts out explicitly (borderWidth 0 in its
  // variant): it is chrome-less by design and never sits in a row
  // as a filled peer.
  borderColor: "transparent",
  borderWidth: 1,
  color: "$onPrimary",
  fontSize: tokens.typography.fontSize.md,
  fontWeight: tokens.typography.fontWeight.semibold,
  paddingHorizontal: tokens.spacing[4],
  paddingVertical: tokens.spacing[3],

  variants: {
    variant: {
      primary: {
        backgroundColor: "$primary",
        color: "$onPrimary",
      },
      secondary: {
        backgroundColor: tokens.colors.gray.gray3,
        // #459: a 1px border in the variant's text color — without
        // it the light-gray fill reads borderless and looks bad on
        // tinted surfaces (e.g. a secondary button inside an info
        // Alert). The border color is the same gray10 token as the
        // label color below and in `variantLabelColors`, so border
        // and text always match; the disabled state's frame opacity
        // dims the border with the rest of the button.
        borderColor: tokens.colors.gray.gray10,
        borderWidth: 1,
        color: tokens.colors.gray.gray10,
      },
      ghost: {
        // DEPRECATED (#463): the ghost VARIANT is kept working for
        // hosts that still spell it, but new code uses the `ghost`
        // boolean prop below, which composes with the real variants.
        // Text-only by design: no fill and no border at rest. (An earlier
        // revision added a subtle fill plus border for visibility, but
        // ghost means chrome-less — the fill made it read as a secondary
        // button.) Readability comes from the label color, which the
        // Button wrapper below sets per variant — a variant-level `color`
        // does not reach Tamagui Button's internal text element.
        backgroundColor: "transparent",
        borderWidth: 0,
      },
      danger: {
        // Danger ramp step 7 (not the $danger role at step 6) so white
        // label text keeps WCAG AA contrast on the filled background —
        // same value the apps' destructive buttons already render.
        backgroundColor: tokens.colors.danger.danger7,
        color: "#ffffff",
      },
      accent: {
        // The mastery/completion treatment (#850): the fill is the
        // active theme's semantic accent — the role the design brief
        // reserves for progress/mastery (muted gold #b45309 in
        // Memorize's Quiet Dawn, sage in Eciperay's Warm Harvest) —
        // with a white label: white on the Memorize gold keeps WCAG
        // AA contrast (~5:1), as it does on the sage accent. Reserve
        // it for mastery moments (e.g. "Finish — mark memorized");
        // ordinary primary/navigation actions stay `primary`.
        backgroundColor: "$accent",
        color: "#ffffff",
      },
    },
    size: {
      // #469: one explicit minimum height per size, shared by every form
      // (labeled, icon+label, icon-only, link) — a minimum, not a fixed
      // height, so a wrapped label in a grow button can still expand
      // the frame (CodeRabbit finding on PR #520). The values are the
      // icon-only boxes below, so no form can drift shorter than
      // the 44px touch-target floor again.
      sm: {
        fontSize: tokens.typography.fontSize.sm,
        minHeight: 44,
        paddingHorizontal: tokens.spacing[3],
        paddingVertical: tokens.spacing[2],
      },
      md: {
        fontSize: tokens.typography.fontSize.md,
        minHeight: 48,
        paddingHorizontal: tokens.spacing[4],
        paddingVertical: tokens.spacing[3],
      },
      lg: {
        fontSize: tokens.typography.fontSize.lg,
        minHeight: 56,
        paddingHorizontal: tokens.spacing[6],
        // spacing[3], not [4]: with the 24px lg glyph, spacing[4]
        // padding totals 58px with the border — taller than the
        // 56px icon-only box this size must match (#469, CodeRabbit
        // finding on PR #520). At spacing[3] the content totals
        // 50px, so minHeight governs the single-line height.
        paddingVertical: tokens.spacing[3],
      },
    },
    // The ghost treatment (#463): a boolean, not a variant, so it
    // composes with primary/secondary/danger — the background
    // becomes transparent and any border is removed (overriding the
    // secondary variant's #459 border), while the label/glyph ink
    // follows the variant (the wrapper's ghost ink maps below).
    // Declared BEFORE `selected` so a selected toggle's filled
    // primary treatment still overrides it: the toggle's meaning
    // is its fill, ghost composes with the resting variants only.
    ghost: {
      true: {
        backgroundColor: "transparent",
        borderWidth: 0,
      },
    },
    // The toggle treatment: a selected toggle button takes the
    // primary fill and on-primary ink whatever its resting variant,
    // so a row of toggle buttons reads as one control whose pressed
    // member is filled (the treatment the retired ToggleChipGroup's
    // chips rendered). Pair it with a resting variant that differs
    // (e.g. `secondary`) so the selected member stands apart.
    selected: {
      true: {
        backgroundColor: "$primary",
        color: "$onPrimary",
      },
    },
    disabled: {
      true: {
        opacity: 0.5,
      },
    },
  } as const,

  defaultVariants: {
    variant: "primary",
    size: "md",
  } as const,
};

const StyledButton = styled(TamaguiButton, {
  name: "Button",
  ...buttonFrameConfig,
});

const StyledLinkButton = styled(Anchor, {
  name: "ButtonLink",
  ...buttonFrameConfig,

  // An anchor is a text element, not a flex frame: on web it is
  // `display: inline` by default, which ignores the frame's width
  // in normal flow (a width="100%" CTA link would shrink to its
  // label) — so web gets a real flex frame, centering the label
  // the way the button form centers its content (CodeRabbit
  // finding on PR #283; the same defect class as BackLink's href
  // anchor, verified the same way in the SSR-generated CSS). The
  // v3 flat `web:` clauses scope this to web; native is unchanged.
  display: "web:flex",
  alignItems: "web:center",
  justifyContent: "web:center",
  textAlign: "center",
  // A web anchor carries the UA link underline; the button form
  // has none, and the two forms are contracted to look identical
  // (manual Storybook QA finding on PR #283 — every href form's
  // label rendered underlined, no button counterpart was).
  textDecorationLine: "none",
});

type StyledButtonProps = GetProps<typeof StyledButton>;

/**
 * Button's own props, minus the entries the wrapper manages or gives
 * a design-system meaning: `disabled` (mirrored into the
 * accessibility state), `children` (the label — declared per
 * ButtonProps shape below), Tamagui Button's own `icon` prop
 * (a rendered node/callback in Tamagui's API; the design system's
 * icon slot takes an icon COMPONENT instead, declared here), and
 * `href` (the activation discriminant — declared per ButtonProps
 * shape below, and destructured by the wrapper so it can never leak
 * onto the rendered button element as a stray attribute).
 */
type ButtonOwnProps = Omit<
  StyledButtonProps,
  "disabled" | "children" | "icon" | "href" | "backgroundColor" | "color"
> & {
  disabled?: boolean;
  /**
   * The semantic tone (#480): "danger" on a `secondary` button
   * renders the danger treatment Button owns internally — danger1
   * fill, danger8 label/glyph ink, and a danger8 border (the #459
   * border-takes-label-color rule) — instead of the caller passing
   * background/color styling props, which Button no longer accepts
   * (its styles are its own). Default "default": the variant's
   * ordinary treatment. The tone ONLY takes effect on an unselected
   * `secondary` button: on any other variant, or on a selected
   * toggle, `tone="danger"` is ignored — for a danger-styled action
   * in another form, use `variant="danger"` instead.
   */
  tone?: "default" | "danger";
  /**
   * The ghost treatment (#463): a boolean prop, NOT a variant —
   * it composes with the real variants. When set, the background
   * becomes transparent and any border is removed, and the label
   * and glyph ink match the variant (primary: `$primary`,
   * secondary: gray10, danger: danger7, accent: `$accent`). A selected toggle's
   * filled treatment still wins over it. (The legacy
   * `ghost` spelling is deprecated: it keeps rendering
   * with the old `$link` ink until hosts migrate to this prop.)
   */
  ghost?: boolean;
  /**
   * Toggle-button state: when the caller passes `selected` (true
   * or false), the button is a TOGGLE — it renders the selected
   * treatment while true (primary fill, on-primary ink, whatever
   * the resting `variant`) and announces itself as a toggle:
   * `aria-pressed` on web, `accessibilityState.selected` on
   * native. This is the semantic replacement for the retired chip
   * components' selectable pills (#119 dedupe): a selectable
   * option is a toggle button, composed in a ButtonRow. Leave
   * `selected` unpassed for an ordinary action button.
   */
  selected?: boolean;
  /**
   * Grow to fill the row's remaining width (flexGrow with a
   * content-sized basis): the primary action in an action row
   * claims the space the row's other actions leave — the way
   * SearchField's `grow` lets a field take its row's remaining
   * width. A layout semantic, not a style value: the row still
   * owns the button's size and separation.
   */
  grow?: boolean;
  /**
   * The icon slot: the NAME of one of the design system's semantic
   * icons ("print", "share", "add", … — the internal registry's
   * `IconName` set, #438 Part 4). The name is data, not a
   * component: Button resolves it through the icon registry and
   * renders the glyph itself, at the size's standard glyph size
   * (18/20/24px for sm/md/lg), inked in the variant's label color
   * resolved from the active theme, to the LEFT of the label; with
   * no label it is the button's only content. This is CONTENT, not
   * styling — there is deliberately no icon color, size, or style
   * prop: Button owns its styling completely, the same rule that
   * keeps styling props off every DS component. The glyph is
   * decorative — the button carries the accessible name (the label
   * text, or `accessibilityLabel` when icon-only).
   */
  icon?: IconName;
  /**
   * The loading state (#1118): while true, the button is disabled
   * and a `Spinner` renders in the icon slot — to the left of the
   * label, at the size's standard glyph size — replacing any icon.
   * The label stays unchanged, so the button keeps its geometry
   * and its accessible name while the operation is in flight.
   * Button owns the spinner's styling, like the icon slot's.
   */
  loading?: boolean;
};

/** The button form's label/icon shapes (activation by callback). */
type ButtonIconShapes =
  | {
      /** No icon: the plain labeled button, unchanged. */
      icon?: undefined;
      /** The label text. A labeled button is named by its text. */
      children?: ReactNode;
      accessibilityLabel?: string;
    }
  | {
      /**
       * Icon + label: the glyph renders left of the label text.
       * Boolean children are excluded — `false` renders no label,
       * so it belongs to the icon-only shape below, where the
       * label requirement lives.
       */
      icon: IconName;
      children: Exclude<NonNullable<ReactNode>, boolean>;
      accessibilityLabel?: string;
    }
  | {
      /**
       * Icon-only: no label text (no children, or only
       * boolean/null children, which render nothing), so
       * `accessibilityLabel` is REQUIRED — it is the only name
       * assistive tech (and tests querying by role + name) can
       * find the button by.
       */
      icon: IconName;
      children?: boolean | null;
      accessibilityLabel: string;
    };

type StyledLinkButtonProps = GetProps<typeof StyledLinkButton>;

/**
 * The href (link) form's props: the Anchor frame's props, minus the
 * entries the wrapper manages (`disabled`, `children`) and the
 * button-form-only entries (`icon`, `onPress` — a link navigates;
 * it does not take a press callback).
 */
type ButtonLinkProps = Omit<
  StyledLinkButtonProps,
  "disabled" | "children" | "icon" | "onPress" | "backgroundColor" | "color"
> & {
  disabled?: boolean;
  /** The semantic tone (#480): see ButtonOwnProps — it only takes
   * effect on an unselected `secondary` button and is ignored on
   * other variants; use `variant="danger"` for those. */
  tone?: "default" | "danger";
  /** The ghost treatment (#463): see ButtonOwnProps — the link
   * form composes it with its variant exactly as the button form
   * does. */
  ghost?: boolean;
  /**
   * The link's destination. Giving Button an `href` makes it a
   * LINK (#248's navigation rule: a control that navigates to
   * another page is a link with an href; anything else is a button
   * element with a callback): on web it renders a real anchor
   * carrying the href, and on native a press opens the href through
   * the platform link path. The frame, variants, and sizes are the
   * button form's own — only the element and the activation differ.
   * Native contract (shared by every DS href form): the href is
   * forwarded verbatim to `Linking.openURL`, which requires a
   * scheme-bearing URL an installed app can open — so on native
   * the host passes an absolute URL (the app's deep-link scheme
   * or an https URL); root-relative paths such as "/recipes" are
   * web-form destinations. The design system has no base URL or
   * router to resolve a relative path against, so composing the
   * per-platform destination is the host's part of the contract
   * (the host composes hrefs from its routes, #248).
   */
  href: string;
  /** Grow to fill the row's remaining width (see ButtonOwnProps). */
  grow?: boolean;
  /** A link navigates — it is never a toggle; `selected` belongs
   * to the button form. */
  selected?: never;
  /** A link navigates — press callbacks belong to the button form. */
  onPress?: never;
  /**
   * The icon slot belongs to the button form: an anchor's content
   * is its label text (a navigating control that needs richer
   * content is a card/row link, not a Button).
   */
  icon?: never;
  /** The label text. A labeled link is named by its text. */
  children?: ReactNode;
  accessibilityLabel?: string;
};

export type ButtonProps =
  (ButtonOwnProps & { href?: undefined } & ButtonIconShapes) | ButtonLinkProps;

/**
 * The widened field set the wrapper renders from. The public
 * `ButtonProps` union keeps the two activation forms mutually
 * exclusive at call sites; the members agree on every shared
 * field's type, so rendering reads them through this one shape.
 */
type ButtonRenderProps = ButtonOwnProps & {
  href?: string;
  /** Internal-only ink override (#480): NOT part of the public
   * ButtonProps — see ButtonInternal below. */
  internalInk?: string;
  icon?: IconName;
  loading?: boolean;
  children?: ReactNode;
  accessibilityLabel?: string;
  selected?: boolean;
};

/**
 * Label colors per variant. These must be passed as an instance `color`
 * prop: Tamagui Button forwards its base/instance `color` to the internal
 * text element, but a `styled()` variant's `color` only styles the frame —
 * so the ghost variant rendered its label in the base `$onPrimary` (white)
 * on a transparent background, and the secondary variant rendered white on
 * light gray. Both were effectively invisible.
 */
const variantLabelColors = {
  primary: "$onPrimary",
  secondary: tokens.colors.gray.gray10,
  // $link is the dark-aware text role: a dark step on light surfaces and
  // the lightened step in dark themes, so the text-only ghost label keeps
  // AA contrast in both modes (the base $onPrimary white was invisible on
  // light backgrounds — the original defect). DEPRECATED (#463): this
  // entry serves only the legacy `ghost` spelling; the
  // `ghost` prop inks per variant from `ghostLabelColors` below.
  ghost: "$link",
  danger: "#ffffff",
  accent: "#ffffff",
} as const;

/**
 * Label colors for the `ghost` PROP (#463): the ghost treatment
 * keeps the variant's own ink — the fill tokens the variants
 * already use ($primary fill / gray10 label / danger7 fill) —
 * because on a transparent background the filled variants' label
 * colors ($onPrimary white, #ffffff) would be invisible.
 */
const ghostLabelColors = {
  primary: "$primary",
  secondary: tokens.colors.gray.gray10,
  danger: tokens.colors.danger.danger7,
  accent: "$accent",
} as const;

/** Standard glyph size per Button size, for the icon slot. */
const glyphSizes = {
  sm: 18,
  md: 20,
  lg: 24,
} as const;

/**
 * The icon-only touch target per Button size: one square box, so
 * icon-only actions line up identically wherever hosts use them.
 * Every box clears the 44px touch-target floor the design system
 * already holds (SearchField's clear button).
 */
const iconOnlyBoxes = {
  sm: 44,
  md: 48,
  lg: 56,
} as const;

/**
 * The ghost text skeleton's bone height per Button size (#278):
 * the label size's bone from TextSkeleton's line-box table — a
 * ghost button skeletonizes as TEXT (one bone where its label
 * sits), not as a filled box, because it has no background or
 * border to fill (Stephen on #551).
 */
const ghostLabelBoneHeights = {
  sm: LINE_BOXES.sm.bone,
  md: LINE_BOXES.md.bone,
  lg: LINE_BOXES.lg.bone,
} as const;

/** Label font size per Button size, for the ghost bone's width. */
const ghostLabelFontSizes = {
  sm: tokens.typography.fontSize.sm,
  md: tokens.typography.fontSize.md,
  lg: tokens.typography.fontSize.lg,
} as const;

/**
 * The frame treatment BOTH activation forms share (#587 phase 3):
 * the label color, the loading inertness, the danger fill, the
 * #459 rule (a secondary frame's border always takes the label
 * color — gray10 by default, the danger8 ink under the danger
 * tone, the on-primary ink on a selected toggle), and the
 * skeleton treatment, which wins over every variant fill: a
 * filled variant's frame and border take the bone fill, so its
 * rectangle is one solid bone, while a ghost button keeps its
 * transparent, borderless frame and skeletonizes as text instead
 * (Stephen on #551). One builder, so the link and button forms
 * can never drift apart on any of these.
 */
function buttonFrameTreatment({
  labelColor,
  scopedLoading,
  dangerFillApplies,
  variant,
  ghostSkeleton,
}: {
  labelColor: string;
  scopedLoading: boolean;
  dangerFillApplies: boolean;
  variant: ButtonRenderProps["variant"];
  ghostSkeleton: boolean;
}) {
  return {
    color: labelColor,
    ...(scopedLoading ? { pointerEvents: "none" as const } : null),
    ...(dangerFillApplies ? { backgroundColor: tokens.colors.danger.danger1 } : null),
    ...(variant === "secondary" ? { borderColor: labelColor } : null),
    ...(scopedLoading
      ? ghostSkeleton
        ? { backgroundColor: "transparent", borderColor: "transparent", borderWidth: 0 }
        : { backgroundColor: "$borderColor", borderColor: "$borderColor" }
      : null),
  };
}

/**
 * Universal cross-platform button (web + React Native via Tamagui).
 *
 * Props: `variant` ("primary" | "secondary" | "danger" | "accent"
 * — "accent" is the mastery/completion treatment, #850 — the
 * "ghost" variant value is DEPRECATED, #463), `ghost` (boolean:
 * transparent background, no border, ink matching the variant —
 * it composes with the variants instead of being one), `size`
 * ("sm" | "md" | "lg"), `disabled`, `grow` (claim the row's remaining
 * width). All styling is token-driven. Use
 * `danger` for destructive actions (delete, revoke, remove).
 *
 * Two activation forms (#248's navigation rule — a control that
 * navigates to another page is a link with an href; anything else is
 * a button element with a callback):
 *
 * - Button form (default): pass `onPress`; renders a `<button>`
 *   element on web, a pressable on native.
 * - Link form: pass `href` (and no `onPress`, no `icon`); renders a
 *   real `<a href>` on web with the identical frame, variants, and
 *   sizes, and on native a press opens the href through the platform
 *   link path. While `disabled`, the link renders WITHOUT its href
 *   (the ARIA disabled-link pattern): it stays visible and announced
 *   as disabled but cannot be followed on either platform.
 *
 * Toggle form: pass `selected` (true/false) and the button is a
 * toggle — the selected member renders the primary treatment and
 * is announced as pressed (`aria-pressed` on web,
 * `accessibilityState.selected` on native). Selectable option
 * sets compose toggle buttons in a ButtonRow; this replaces the
 * retired chip components (#119 dedupe — chips are removed from
 * the design system entirely; a selectable pill is a button).
 *
 * Loading state (#1118): pass `loading` and the button disables
 * itself and renders a Spinner in the icon slot, to the left of
 * the unchanged label (replacing any icon) while the caller's
 * operation is in flight.
 *
 * Icon slot: pass an icon NAME as `icon` (#438 Part 4) and the glyph renders to
 * the left of the label, in the variant's label color; pass no label
 * and the button is icon-only — a square target (44/48/56px) that
 * then requires `accessibilityLabel` (see ButtonProps). Button owns
 * all of the slot's styling; there are no icon styling props.
 *
 * Loading (#278): a Button inside a composite's LoadingScope
 * renders as a rectangle skeleton of itself — the same frame,
 * variant, size, and icon layout at the same geometry, filled
 * with the skeleton bone fill (label and glyph inked in the fill
 * too, so the frame keeps its content-driven size but shows no
 * readable content), disabled and inert, its href withheld in
 * the link form, and hidden from assistive tech. Composites
 * therefore keep rendering their action buttons while loading
 * instead of dropping them: the button skeletonizes itself.
 * The ghost exception (Stephen on #551): a ghost button — the
 * `ghost` prop or the deprecated `ghost` variant — has no
 * background or border to fill, so it skeletonizes as TEXT
 * instead: its frame stays transparent and borderless at its
 * normal geometry, and its label is replaced by one text bone
 * sized from the label, so the button reads as a text skeleton,
 * not a box. An icon, when present, stays inked in the fill.
 * Accessibility: exposes `accessibilityRole="button"` ("link" in the
 * href form) and mirrors `disabled` into `accessibilityState`. Caller accessibility props
 * (`accessibilityLabel`, `accessibilityState`, …) go through
 * `platformAccessibilityProps` (#235): Tamagui's web renderer forwards
 * them to the DOM verbatim (`accessibilitylabel="…"`,
 * `accessibilitystate="[object Object]"`, no accessible name), so on
 * web they are translated to their ARIA equivalents (`aria-label`,
 * `aria-disabled`, …) and the RN-only props are dropped; on native
 * they pass through unchanged. A caller-passed ARIA prop in `rest`
 * still wins over the translated one.
 */
function ButtonImpl(props: ButtonRenderProps, ref: Ref<TamaguiElement>) {
  const {
    disabled = false,
    variant = "primary",
    ghost = false,
    size = "md",
    grow = false,
    selected,
    icon,
    loading = false,
    children,
    tone,
    internalInk,
    href,
    onPress,
    accessible,
    accessibilityElementsHidden,
    accessibilityHint,
    accessibilityLabel,
    accessibilityLabelledBy,
    accessibilityLiveRegion,
    accessibilityRole,
    accessibilityState,
    accessibilityValue,
    ...rest
  } = props;
  // The icon slot takes a NAME (#438 Part 4): resolve it to the
  // registry's glyph component here; an absent name renders no
  // glyph, exactly as an absent icon prop did before.
  const IconGlyph = icon === undefined ? undefined : iconsByName[icon];
  // Loading (#278): inside an active LoadingScope the button is
  // part of a loading composite, so it renders as a RECTANGLE
  // SKELETON of itself (Stephen on #551) — the same frame at the
  // same geometry, filled with the skeleton bone fill, inert and
  // hidden from assistive tech (the composite's region carries
  // the busy state) — unless it is a ghost button, which
  // skeletonizes as text instead (see ghostSkeleton below). The
  // bone fill is the theme's border role,
  // resolved the way SkeletonBone resolves it: the Tamagui theme
  // reference ("$borderColor") for the frame and label, the
  // concrete value for the glyph (react-native-svg cannot
  // resolve theme variables).
  const scopedLoading = useLoadingScope();
  const theme = useTheme();
  const skeletonFill =
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- Tamagui theme values are possibly undefined under the standalone strict tsc check (TagsPage compat tests); the chain is load-bearing there.
    typeof theme.borderColor?.val === "string" ? theme.borderColor.val : tokens.colors.gray.gray3;
  // A skeleton button never activates: it renders disabled (which
  // also withholds the link form's href below) and drops its
  // press handler at the render sites.
  const effectiveDisabled = disabled || scopedLoading || loading;
  // The loading spinner (#1118) occupies the icon slot: it renders
  // where a glyph would, at the glyph's size, and replaces any icon
  // while the operation is in flight. Inside a LoadingScope the
  // skeleton treatment wins (the button skeletonizes as a whole).
  const showSpinner = loading && !scopedLoading;
  // The ghost exception (Stephen on #551): a ghost button — the
  // `ghost` prop, or the deprecated `ghost` variant spelling —
  // has no background or border, so a filled rectangle would
  // invent a box the loaded button never shows. It skeletonizes
  // as TEXT instead: the frame stays transparent and borderless
  // (its normal padding and minimum height keep the surrounding
  // layout unchanged) and the label is replaced by ONE text
  // bone, sized from the label the way TextSkeleton sizes a
  // line — height from the size's bone height, width estimated
  // from the label's length at the size's font size (a non-string
  // label gets a standard mid-width bone).
  const ghostSkeleton = scopedLoading && (ghost || variant === "ghost");
  const ghostLabelBone = ghostSkeleton ? (
    <SkeletonBone
      width={
        typeof children === "string"
          ? Math.max(
              24,
              Math.round(
                children.length *
                  (ghostLabelFontSizes[size as keyof typeof ghostLabelFontSizes]) *
                  0.52,
              ),
            )
          : 56
      }
      height={
        ghostLabelBoneHeights[size as keyof typeof ghostLabelBoneHeights]
      }
      borderRadius="$radiusMd"
    />
  ) : null;
  // `variant`'s prop type also admits Tamagui Button's built-in variant
  // names; only the four design-system variants have a mapped label color.
  // A selected toggle takes the primary ink, matching its fill. The
  // ghost PROP (#463) inks from the ghost map — the variant's own
  // ink — unless selected (the toggle fill wins).
  const ghostInkApplies =
    ghost &&
    !selected &&
    (variant === "primary" ||
      variant === "secondary" ||
      variant === "danger" ||
      variant === "accent");
  // The danger tone (#480) applies to the secondary form: Button
  // owns the danger1 fill / danger8 ink treatment internally.
  const dangerToneApplies = tone === "danger" && variant === "secondary" && !selected;
  // The fill is a separate decision from the ink: the ghost
  // treatment (#463) keeps its transparent background, so a ghost
  // danger button keeps the danger label/glyph ink (and the
  // border color, hidden by ghost's zero border width) but takes
  // no danger1 fill — the instance backgroundColor would otherwise
  // override the ghost variant's transparent fill.
  const dangerFillApplies = dangerToneApplies && !ghost;
  const labelColor = scopedLoading
    ? "$borderColor"
    : (internalInk ??
      (selected
        ? "$onPrimary"
        : dangerToneApplies
          ? tokens.colors.danger.danger8
          : ghostInkApplies
            ? ghostLabelColors[variant as keyof typeof ghostLabelColors]
            : variantLabelColors[variant as keyof typeof variantLabelColors]));
  const variantGlyphInk = useVariantGlyphInk(
    selected ? "primary" : typeof variant === "string" ? variant : undefined,
    ghostInkApplies,
    dangerToneApplies,
  );
  const glyphInk = scopedLoading ? skeletonFill : variantGlyphInk;
  // The loading spinner's ink (#1118): Tamagui's Spinner resolves
  // its color as a THEME KEY (see Spinner.tsx), so the spinner
  // takes a key name, never the label color's concrete value —
  // the on-primary key on filled variants, the text key on the
  // light secondary frame, and the variant's own role key under
  // the ghost treatment.
  const spinnerColor = selected
    ? "onPrimary"
    : dangerToneApplies
      ? "danger"
      : ghostInkApplies
        ? variant === "secondary"
          ? "color"
          : variant === "danger"
            ? "danger"
            : variant === "accent"
              ? "accent"
              : "primary"
        : variant === "secondary"
          ? "color"
          : "onPrimary";
  const isLink = href !== undefined;
  const a11yProps = platformAccessibilityProps({
    accessible,
    // A skeleton button announces nothing (the SkeletonBone
    // treatment): hidden from assistive tech while loading,
    // whatever the caller passed.
    accessibilityElementsHidden: scopedLoading ? true : accessibilityElementsHidden,
    accessibilityHint,
    // A skeleton button carries no accessible name either: it is
    // hidden, so a label would only leak the real content the
    // skeleton stands in for (a CardRow action's composed label
    // names the row's real title).
    accessibilityLabel: scopedLoading ? undefined : accessibilityLabel,
    accessibilityLabelledBy,
    accessibilityLiveRegion,
    accessibilityRole: accessibilityRole ?? (isLink ? "link" : "button"),
    accessibilityState: { disabled: effectiveDisabled, ...accessibilityState },
    accessibilityValue,
  });
  if (isLink) {
    // The label renders inside ONE text container, not as direct
    // children of the flex anchor: flex layout drops whitespace-only
    // text nodes between flex items, so a formatted label such as
    // <span>Save</span>{" "}<span>recipe</span> would render as
    // "Saverecipe" (CodeRabbit finding on PR #283). The button form
    // keeps that space because Tamagui Button wraps text children
    // in its own text elements; the single nested Text is the link
    // form's equivalent — its content flows inline again. The Text
    // carries the label's own styling explicitly (the same values
    // the frame's variants and the wrapper's instance props give
    // the button form's internal text): the variant label color,
    // the size's font size, the semibold weight, the body family.
    // Caller typography props win over those defaults, exactly as
    // they did when the label was the anchor's own text (and as
    // they do in the button form, where Tamagui forwards instance
    // typography to its internal text): a caller-passed fontSize /
    // fontWeight / fontFamily arrives in `rest` bound for the
    // frame, and the label must resolve from the same values or
    // the explicit Text props would silently override them
    // (CodeRabbit finding on PR #283).
    const callerType = rest as Pick<
      StyledLinkButtonProps,
      "fontSize" | "fontWeight" | "fontFamily"
    >;
    const labelFontSize = callerType.fontSize;
    const labelFontWeight = callerType.fontWeight ?? tokens.typography.fontWeight.semibold;
    const labelFontFamily = callerType.fontFamily ?? "$body";
    return (
      <StyledLinkButton
        ref={ref}
        {...a11yProps}
        // A disabled link is not followable: the href is withheld
        // entirely (ARIA's disabled-link pattern — the attribute is
        // absent, not empty) while the disabled state above still
        // announces it. On native the Anchor opens the href only
        // when one is present, so the press is inert too.
        {...(effectiveDisabled ? {} : { href })}
        disabled={effectiveDisabled}
        variant={variant}
        {...(ghost ? { ghost: true } : null)}
        size={size}
        // The shared frame treatment (label color, #459 border,
        // danger fill, skeleton fill) — see buttonFrameTreatment.
        // The link form has no selected state, so it needs no
        // departure beyond what the builder already covers.
        {...buttonFrameTreatment({
          labelColor,
          scopedLoading,
          dangerFillApplies,
          variant,
          ghostSkeleton,
        })}
        // Same instance-prop rule as the button form's `color`: the
        // BARE font name ("body", no "$") is the form that makes
        // Tamagui emit the font-context class defining `--f-family`
        // (see Text, #69). A caller-passed `fontFamily` in `rest`
        // still wins.
        fontFamily="body"
        // `grow` claims the row's remaining width — but only when
        // the caller has not set `flex` themselves: an explicit
        // `flex` shorthand and these longhands can coexist on the
        // frame, and spread order alone does not settle which one
        // native layout honors, so a caller-passed flex displaces
        // grow entirely (CodeRabbit finding on PR #314). The basis
        // stays content-sized ("auto"), never `flex: 1`'s zero
        // basis: in a wrapping row (ButtonRow), line-breaking
        // measures a zero-basis button at ~0 and on native its
        // grown width can collapse below the label's content width
        // — the label then wraps a character at a time (seen in
        // RecipeDetailPage's Start Cooking link, PR #314's VR
        // baselines). A content-sized basis makes line-breaking
        // account for the label, flexGrow claims the line's
        // remaining width, and flexShrink 0 stops the wrap/shrink
        // pass from compressing the button below its content (the
        // strip above is what shrink 1 produced even with the
        // basis fixed). maxWidth caps the grown frame at the row's
        // width, so with shrink off an over-wide label wraps inside
        // the frame instead of overflowing the row (CodeRabbit
        // finding on PR #314).
        {...(grow && rest.flex === undefined
          ? { flexGrow: 1, flexShrink: 0, flexBasis: "auto", maxWidth: "100%" }
          : null)}
        // `rest` is read through the widened render shape (its
        // fields are the button frame's); call sites are typed by
        // ButtonLinkProps, so what actually arrives is the link
        // frame's own props — the cast states that for the spread.
        {...(rest as Omit<
          StyledLinkButtonProps,
          "href" | "disabled" | "children" | "variant" | "size" | "color" | "fontFamily"
        >)}
      >
        {ghostSkeleton && Children.count(children) > 0 ? (
          // The ghost skeleton: one text bone where the label
          // sits (the frame centers its content), not the label.
          ghostLabelBone
        ) : Children.count(children) > 0 ? (
          <TamaguiText
            color={labelColor}
            fontFamily={labelFontFamily}
            fontSize={labelFontSize}
            fontWeight={labelFontWeight}
          >
            {children}
          </TamaguiText>
        ) : (
          children
        )}
      </StyledLinkButton>
    );
  }
  // Renderable-label detection: Children.toArray drops the child
  // forms that render nothing (null, undefined, booleans); an empty
  // string is dropped by the some() check. Anything left — text, a
  // number, an element — is a real label. With an icon and no
  // renderable label, the button is icon-only.
  const hasLabel = Children.toArray(children).some((child) => child !== "");
  const iconOnly = (IconGlyph !== undefined || showSpinner) && !hasLabel;
  const glyphSize = glyphSizes[size as keyof typeof glyphSizes];
  const iconOnlyBox = iconOnlyBoxes[size as keyof typeof iconOnlyBoxes];
  return (
    <StyledButton
      ref={ref}
      {...a11yProps}
      // The toggle announcement, one mechanism per platform (the
      // retired ToggleChipGroup's contract): web gets the explicit
      // `aria-pressed` a toggle button is announced by; native gets
      // `accessibilityState.selected` merged over the state the
      // helper spread above already carries.
      {...(selected === undefined
        ? null
        : isWeb
          ? { "aria-pressed": selected }
          : { accessibilityState: { disabled, selected, ...accessibilityState } })}
      onPress={scopedLoading ? undefined : onPress}
      disabled={effectiveDisabled}
      variant={variant}
      {...(ghost ? { ghost: true } : null)}
      size={size}
      {...(selected === undefined ? null : { selected })}
      // The shared frame treatment (label color, #459 border,
      // danger fill, skeleton fill) — see buttonFrameTreatment.
      {...buttonFrameTreatment({
        labelColor,
        scopedLoading,
        dangerFillApplies,
        variant,
        ghostSkeleton,
      })}
      // Same instance-prop rule as `color` above, for the family:
      // Tamagui Button forwards an instance `fontFamily` to its
      // internal text element, and the BARE font name ("body", no
      // "$") is the form that makes Tamagui emit the font-context
      // class defining `--f-family` (see Text, #69); a styled()-only
      // or "$body" family left the label inheriting the page's
      // default family while fonted primitives (Input, Label)
      // rendered in the theme stack. A caller-passed `fontFamily`
      // in `rest` still wins.
      fontFamily="body"
      // The icon slot's layout is Button's own styling: a fixed gap
      // between glyph and label, and — icon-only — the size's text
      // padding zeroed with the square standard box pinned
      // (flexShrink 0, so a tight row cannot compress the target).
      // Instance props on Button's own styled frame, not caller
      // styling; a caller-passed value in `rest` still wins.
      {...(IconGlyph || showSpinner ? { gap: tokens.spacing[2] } : null)}
      {...(iconOnly
        ? {
            width: iconOnlyBox,
            height: iconOnlyBox,
            flexShrink: 0,
            paddingHorizontal: 0,
            paddingVertical: 0,
            alignItems: "center",
            justifyContent: "center",
          }
        : null)}
      // `grow` claims the row's remaining width, under the same
      // two rules recorded at the link form's spread: a
      // caller-passed `flex` displaces grow entirely, and the
      // grown frame is capped at the row's width. The basis stays
      // content-sized ("auto") for the reason recorded there: a
      // zero basis collapses the button in a wrapping row on
      // native.
      {...(grow && rest.flex === undefined
        ? { flexGrow: 1, flexShrink: 0, flexBasis: "auto", maxWidth: "100%" }
        : null)}
      {...rest}
    >
      {showSpinner ? (
        <Spinner size={glyphSize} label="Loading" color={spinnerColor} />
      ) : IconGlyph ? (
        <IconGlyph size={glyphSize} color={glyphInk} />
      ) : null}
      {/* The ghost skeleton swaps the label for its text bone;
          every other form renders the label after the glyph. The
          label must stay a DIRECT child of the frame: Tamagui
          styles the frame's string children as the button text,
          and wrapping them — a fragment counts as wrapping —
          leaves the label unstyled (Stephen on #551). */}
      {ghostSkeleton ? (hasLabel ? ghostLabelBone : null) : children}
    </StyledButton>
  );
}

/**
 * The public Button: its props (ButtonProps) accept NO styling
 * props — `backgroundColor` and `color` are omitted from the type
 * (#480), so label ink is purely variant/tone-derived and Button
 * owns its styles completely.
 */
export const Button = forwardRef<TamaguiElement, ButtonProps>((props, ref) => {
  return ButtonImpl(props as ButtonRenderProps, ref);
});

/**
 * The internal-only Button form (#480, Stephen-approved plan,
 * option A for the Alert dismiss ink): identical to Button, plus
 * the non-public `internalInk` prop, which overrides the label
 * ink with a caller-supplied color. It exists for exactly one
 * case — Alert's dismiss button, whose glyph must take the
 * alert's own severity text color to keep 3:1 contrast on the
 * alert's pale background (the ghost ink falls below it). It is
 * deliberately NOT exported from the widgets barrel and NOT part
 * of ButtonProps: no host and no other DS component may use it.
 */
export type ButtonInternalProps = ButtonProps & { internalInk?: string };

export const ButtonInternal = forwardRef<TamaguiElement, ButtonInternalProps>(
  (props, ref) => {
    return ButtonImpl(props as ButtonRenderProps, ref);
  },
);
