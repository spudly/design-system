import type { ReactNode } from "react";
import { Anchor, View, isWeb } from "tamagui";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";
import { Spacer } from "../layout/Spacer.js";
import { tokens } from "../../tokens/index.js";
import { platformAccessibilityProps } from "../accessibility.js";
import { Card } from "../layout/Card.js";
import { LinkOverlay } from "../linkOverlay.js";
import { WarningIcon } from "../../icons/WarningIcon.js";

import { Badge } from "./Badge.js";
import { Text } from "./Text.js";
import { Thumbnail } from "./Thumbnail.js";

// Structural flex only: the card's text block expands and may shrink
// within the row (mirrors the app's ThumbnailListCard). The explicit
// flexBasis matters (eciperay #205): with a plain `flex: 1` the basis
// is 0, so on narrow viewports (e.g. a phone at the largest display
// size, ~314dp wide) the row's fixed child — the 64dp thumbnail —
// and any trailing row item consume the entire row and the text
// block collapses to ~0dp wide. Text measured at ~0 width paints
// nothing yet measures extremely tall, which stretched the card past
// the viewport with only the thumbnail visible. A 60dp basis gives
// the row a real line-breaking size, and the text block grows to
// fill its line. (A row action is not a row item at all — it renders
// inline inside this block; see subtitleAction.) At ordinary widths
// nothing changes — the basis is below the width the block already
// gets, so it still just expands.
const textBlockStyle = { flexGrow: 1, flexShrink: 1, flexBasis: 60, minWidth: 0 } as const;

export type MediaRowProps = {
  /** Row detail href. Both the media and the title/subtitle
   * text are links to it (two independent targets, per the
   * design system's link rules — cards are never pressable). */
  href: string;
  /** The row's title — the accessible name of the media link,
   * and the lead of the text link's composed name. */
  title: string;
  /** Optional secondary line under the title (counts, times,
   * attribution — the caller composes the string). It joins
   * the text link's accessible name ("Title, Subtitle"): a
   * title-only label would override the name React Native
   * derives from its Text children and drop the subtitle
   * announcement. */
  subtitle?: string | undefined;
  /** Optional caller-supplied marker (the item's `badgeLabel` —
   * the shared-with-me badge, #415): rendered as a Badge under
   * the subtitle line and folded into the text link's
   * accessible name after the subtitle, so the row announces
   * its marker ("Title, Subtitle, Shared with you") instead of
   * leaving it as unannounced decoration inside a link whose
   * label overrides its content. The badge takes Badge's
   * `accent` tone (#852): the brief's sage secondary/tag role
   * under the Eciperay theme, not the terracotta `info` tone. */
  badgeLabel?: string | undefined;
  /** Optional caller-supplied warning label (the item's
   * `warningLabel`, #948): when
   * present, a very small warning indicator (the DS WarningIcon
   * in the warning ramp's text ink, the Alert treatment) renders
   * beside the title, and the label folds into the text link's
   * accessible name after the badge (the badgeLabel treatment),
   * so the row announces its warning ("Title, Subtitle, Has
   * recipe warnings"). The glyph itself is decorative — the
   * label in the accessible name carries the meaning, never the
   * glyph alone. Absent renders the row exactly as before. */
  warningLabel?: string | undefined;
  /** Optional image URL; absent renders the placeholder well. */
  imageUrl?: string | null | undefined;
  /** Optional control rendered inline in the subtitle flow
   * (after the subtitle text, wrapping with it) — a row action
   * that reads as part of the subtitle line, e.g. a RatingStars
   * log-cook control. It renders inside the text link, so it
   * must cancel its press's default action (the RatingStars
   * contract) to keep the press from also navigating. */
  subtitleAction?: ReactNode;
  /** Optional accessory rendered after the row, inside the list
   * item — an expanded inline form belongs to the row it
   * belongs to. It renders in the same under-row padded wrapper
   * shape the card itself sits in. */
  accessory?: ReactNode;
};

/**
 * The own section's media row: an elevated card holding a 64px
 * thumbnail (or the placeholder well), the title and optional
 * subtitle, an optional caller-supplied badge under the
 * subtitle, and an optional accessory after the row. Composed
 * here in the page from the shared Card, Thumbnail, Text,
 * Badge, and LinkOverlay components (Stephen's tranche rule,
 * 2026-10-29: single-page compositions live in the page, not
 * the library); the row renderer supplies only domain content
 * (href, title, subtitle, badge, image) and slots
 * (subtitleAction, accessory).
 *
 * Both navigation targets are links carrying the row's href
 * (#248) and an accessible name built from the title: the media
 * target wraps only an image (or an empty placeholder), so
 * without the label a screen reader meets an unidentified link
 * for every row; the text target's label also carries the
 * subtitle, the badge, and the warning label when present. A subtitleAction is a
 * third press target nested in the text block's subtitle flow.
 *
 * On native the anchors are Texts and cannot carry these view
 * subtrees (the text block's texts would flow inline and the
 * thumbnail would be measured as text), so both targets
 * platform-split (see LinkOverlay): view-level frames carry the
 * content, and childless anchors stretched over the frames
 * carry the hrefs. The media frame's overlay renders last
 * (topmost, the standard layering); the text frame nests the
 * subtitle action, so its overlay renders underneath and the
 * frame's non-interactive content is pointer-transparent — the
 * action stays nested in the subtitle flow and keeps its own
 * presses.
 */
export function MediaRow({
  href,
  title,
  subtitle,
  badgeLabel,
  warningLabel,
  imageUrl,
  subtitleAction,
  accessory,
}: MediaRowProps) {
  // The native rendering (`native` true) makes two adjustments
  // for the text frame's LinkOverlay: the visible texts are
  // decorative for accessibility (the overlay's composed label
  // is the row's one stop) and pointer-transparent, so native
  // hit testing falls through them to the overlay beneath,
  // while the subtitle action — which keeps the default pointer
  // events inside the box-none flow — still takes its own
  // presses. The badge is display-only, so its row is
  // pointer-transparent on native for the same reason.
  const renderTitleText = (native: boolean) => (
    <Text
      fontWeight={tokens.typography.fontWeight.semibold}
      accessible={native ? false : undefined}
      importantForAccessibility={native ? "no-hide-descendants" : undefined}
      pointerEvents={native ? "none" : undefined}
    >
      {title}
    </Text>
  );
  const renderTextContent = (native: boolean) => (
    <>
      {/* The warning indicator (#948) sits beside the title when
        the caller supplies a warningLabel: the DS WarningIcon at
        16px in the warning ramp's text ink (the Alert severity
        ink), decorative — the label folded into the text link's
        accessible name below carries the meaning. The row wrapper
        needs no decorative props of its own: the title text
        carries them and the icon is decorative by default. On
        native the row is pointer-transparent like the badge row,
        so hit testing falls through to the overlay. */}
      {warningLabel ? (
        <Row middle gap="xs" pointerEvents={native ? "none" : undefined}>
          {renderTitleText(native)}
          <WarningIcon size={16} color={tokens.colors.warning.warning8} />
        </Row>
      ) : (
        renderTitleText(native)
      )}
      {/* The subtitle line is a wrapping inline flow inside the
        text block: the subtitle text first, the subtitle action
        immediately after it (right after the subtitle's final
        segment). The action flows with the text — when the line
        is full it wraps onto the next line of the block, at the
        block's full width — instead of sitting in the card row
        as a third flex item whose fixed width starved this
        block (the #205 failure, seen again in PR #120's narrow
        captures). */}
      {subtitle || subtitleAction ? (
        // The 4px top inset rides the style channel: Row's
        // padding props are uniform per axis (#746).
        <Row
          wrap
          middle
          gap="xs"
          style={{ paddingTop: tokens.spacing[1] }}
          pointerEvents={native ? "box-none" : undefined}
        >
          {subtitle ? (
            <Text
              variant="hint"
              accessible={native ? false : undefined}
              importantForAccessibility={native ? "no-hide-descendants" : undefined}
              pointerEvents={native ? "none" : undefined}
            >
              {subtitle}
            </Text>
          ) : null}
          {subtitleAction}
        </Row>
      ) : null}
      {badgeLabel ? (
        <Row
          style={{ paddingTop: tokens.spacing[1] }}
          accessible={native ? false : undefined}
          importantForAccessibility={native ? "no-hide-descendants" : undefined}
          pointerEvents={native ? "none" : undefined}
        >
          <Badge tone="accent">{badgeLabel}</Badge>
        </Row>
      ) : null}
    </>
  );
  const textContent = renderTextContent(false);
  const media = imageUrl ? (
    <Thumbnail src={imageUrl} variant="row" />
  ) : (
    <View
      width="$16"
      height="$16"
      borderRadius={tokens.radii.md}
      backgroundColor={tokens.colors.gray.gray2}
    />
  );
  const labelParts = [title];
  if (subtitle) labelParts.push(subtitle);
  if (badgeLabel) labelParts.push(badgeLabel);
  if (warningLabel) labelParts.push(warningLabel);
  const textLabel = labelParts.join(", ");
  return (
    <>
      <Col>
        <Card variant="elevated" flexDirection="row" flexWrap="wrap" alignItems="center" gap="m">
          {isWeb ? (
            <Anchor
              href={href}
              textDecorationLine="none"
              display="web:flex"
              {...platformAccessibilityProps({
                accessibilityRole: "link",
                accessibilityLabel: title,
              })}
            >
              {media}
            </Anchor>
          ) : (
            <View position="relative">
              {media}
              <LinkOverlay href={href} accessibilityRole="link" accessibilityLabel={title} />
            </View>
          )}
          {isWeb ? (
            <Anchor
              href={href}
              textDecorationLine="none"
              display="web:flex"
              flexDirection="column"
              style={textBlockStyle}
              {...platformAccessibilityProps({
                accessibilityRole: "link",
                accessibilityLabel: textLabel,
              })}
            >
              {textContent}
            </Anchor>
          ) : (
            <Col style={textBlockStyle} position="relative">
              <LinkOverlay href={href} accessibilityRole="link" accessibilityLabel={textLabel} />
              {renderTextContent(true)}
            </Col>
          )}
        </Card>
        <Spacer y="m" />
      </Col>
      {accessory ? (
        <Col>
          {accessory}
          <Spacer y="m" />
        </Col>
      ) : null}
    </>
  );
}
