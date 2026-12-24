import { Anchor, isWeb, styled } from "tamagui";

import { Row } from "../layout/Row.js";
import type { RowProps } from "../layout/Row.js";
import { BrandMark, type BrandMarkName } from "../../icons/BrandMark.js";
import { tokens } from "../../tokens/tokens.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { LinkOverlay } from "../linkOverlay.js";
import { Text } from "../data/Text.js";

/**
 * The wordmark's brand treatment, carried by the anchor's styled
 * frame: primary ink, semibold, at the large text size, with no
 * underline — a header wordmark is identified by its ink and
 * weight, not by the underline prose links carry (TextLink
 * underlines; the wordmark never did). A web anchor carries the
 * UA link underline, so it is suppressed explicitly (the
 * BackLink pin).
 */
const StyledBrandAnchor = styled(Anchor, {
  name: "BrandLinkAnchor",
  // The brand box is 48px tall and centers its content, so the
  // mark/wordmark shares the header row's one vertical axis
  // with the 48px nav items and icon buttons beside it (#1066
  // review rounds: the logo read as misaligned against the
  // icons while the brand carried 44px against the buttons'
  // 48px).
  minHeight: 48,
  display: "flex",
  alignItems: "center",
  color: "$primary",
  fontSize: tokens.typography.fontSize.lg,
  fontWeight: tokens.typography.fontWeight.semibold,
  textDecorationLine: "none",
});

/**
 * The marked wordmark's web frame (#726): the same styled anchor
 * laid out as a row — the graphic mark, then the wordmark — so
 * the mark and the label share the anchor's one link surface.
 */
const StyledMarkedBrandAnchor = styled(Anchor, {
  name: "BrandLinkMarkedAnchor",
  minHeight: 48,
  color: "$primary",
  fontSize: tokens.typography.fontSize.lg,
  fontWeight: tokens.typography.fontWeight.semibold,
  textDecorationLine: "none",
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  gap: tokens.spacing[2],
});

/**
 * The marked wordmark's native frame (#726): a row the
 * LinkOverlay stretches over — a native Anchor is a Text and
 * cannot lay out the mark beside the label (see LinkOverlay).
 */
/**
 * The marked wordmark's native frame as a function component
 * (#746, Option B): a positioned Row the LinkOverlay stretches
 * over.
 */
function MarkedBrandFrame(props: RowProps) {
  return <Row position="relative" middle gap="s" minHeight={48} {...props} />;
}

export type BrandLinkProps = {
  /** The wordmark text — the caller's brand name, as content. */
  label: string;
  /**
   * The brand's destination — the host's home. The wordmark
   * navigates to another page, so it is a link with an href
   * (#248's navigation rule), never a press callback: a
   * component named *Link carrying the link role must be a real
   * link (Stephen's ruling on PR #311, 2026-10-29). The home
   * destination is canonical — every surface the wordmark
   * renders on has one — so the rule's callback exemptions
   * (mutation-then-navigate controls, genuinely dynamic
   * destinations) do not apply here.
   *
   * Native contract (shared by every DS href form): the href
   * is forwarded verbatim to `Linking.openURL`, which requires
   * a scheme-bearing URL an installed app can open — so on
   * native the host passes an absolute URL (the app's deep-link
   * scheme or an https URL); root-relative paths such as "/"
   * are web-form destinations. The design system has no base
   * URL or router to resolve a relative path against, so
   * composing the per-platform destination is the host's part
   * of the contract (the host composes hrefs from its routes,
   * #248).
   */
  href: string;
  /**
   * The brand's graphic mark, named as data (#726): when the
   * brand has a DS-owned mark, the host names it here and the
   * DS renders its own artwork before the wordmark. Brand
   * identity is data only — never a caller-supplied element
   * (Stephen's 2026-11-19 logos ruling). Omit it for a brand
   * with no mark (Memorize, today): the wordmark renders
   * exactly as before, with no placeholder or empty slot.
   */
  mark?: BrandMarkName;
  /**
   * Hide the visible wordmark text, keeping the graphic mark
   * (when one is named) as the link's visible content
   * (#1066): the AppTopBar's mobile layout drops the wordmark
   * to fit its single row. The link's accessible name stays
   * the brand label either way. With no mark named there is
   * nothing left visible, so callers set this only alongside
   * a mark.
   */
  hideLabel?: boolean;
};

/**
 * The brand wordmark link (#119): a real anchor in the brand
 * treatment (primary ink, semibold, no underline) a site header
 * uses for its wordmark. Extracted from the public page frame
 * for the #119 page de-styling program, so chrome composes the
 * wordmark without setting text styling itself.
 *
 * The rendering is the TextLink href form's: a Tamagui Anchor —
 * a real `<a href>` on web (keyboard-operable by default, so no
 * tabIndex/Enter shim); on native a press opens the href
 * through the platform link path (Tamagui's Anchor calls
 * Linking.openURL internally, so no DS component imports
 * react-native). The label is a single text run, so the anchor
 * carries it directly on both platforms; the view-frame +
 * LinkOverlay split is reserved for multi-child surfaces, whose
 * block children a native Text would flatten into one inline
 * run (see LinkOverlay).
 *
 * Graphic brand mark (#726): when the brand names a mark, the
 * link becomes a multi-child surface — the DS-owned mark
 * (decorative; the anchor's accessible name stays the brand
 * label) before the wordmark — so it takes the split above: on
 * web the styled anchor lays the row out itself; on native a
 * row frame carries the mark and the decorative label, and a
 * childless LinkOverlay stretched over it carries the href and
 * the link's one accessibility stop.
 */
export function BrandLink({ label, href, mark, hideLabel = false }: BrandLinkProps) {
  if (mark === undefined) {
    return (
      <StyledBrandAnchor
        {...platformAccessibilityProps({ accessibilityRole: "link", accessibilityLabel: label })}
        href={href}
        cursor="web:pointer"
      >
        {hideLabel ? null : label}
      </StyledBrandAnchor>
    );
  }
  if (isWeb) {
    return (
      <StyledMarkedBrandAnchor
        {...platformAccessibilityProps({ accessibilityRole: "link", accessibilityLabel: label })}
        href={href}
        cursor="web:pointer"
      >
        <BrandMark mark={mark} size={28} />
        {hideLabel ? null : label}
      </StyledMarkedBrandAnchor>
    );
  }
  return (
    <MarkedBrandFrame>
      <BrandMark mark={mark} size={28} />
      {hideLabel ? null : (
        <Text
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{
            color: "$primary",
            fontSize: tokens.typography.fontSize.lg,
            fontWeight: tokens.typography.fontWeight.semibold,
          }}
        >
          {label}
        </Text>
      )}
      <LinkOverlay href={href} accessibilityRole="link" accessibilityLabel={label} />
    </MarkedBrandFrame>
  );
}
