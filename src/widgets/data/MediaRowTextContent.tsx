import type { ReactNode } from "react";

import { Row } from "../layout/Row.js";
import { tokens } from "../../tokens/tokens.js";
import { WarningIcon } from "../../icons/WarningIcon.js";

import { Badge } from "./Badge.js";
import { Text } from "./Text.js";

export type MediaRowTextContentProps = {
  /** The row's title (see MediaRow). */
  title: string;
  /** Optional secondary line under the title (see MediaRow). */
  subtitle?: string | undefined;
  /** Optional caller-supplied marker (see MediaRow's badgeLabel). */
  badgeLabel?: string | undefined;
  /** Optional caller-supplied warning label (see MediaRow's
   * warningLabel). */
  warningLabel?: string | undefined;
  /** Optional control rendered inline in the subtitle flow
   * (see MediaRow). */
  subtitleAction?: ReactNode;
  /** The native rendering flag (see MediaRow): the visible
   * texts are decorative for accessibility and
   * pointer-transparent, so the text frame's LinkOverlay —
   * whose composed label is the row's one stop — takes the
   * presses, while the subtitle action keeps its own. */
  native: boolean;
};

/**
 * MediaRow's text block: the title (with the optional warning
 * indicator beside it), the wrapping subtitle flow, and the
 * optional badge row. Split out of MediaRow.tsx for the file
 * length cap (#948): MediaRow owns the card, the media, and the
 * two link targets; this block owns only the texts they carry.
 */
export function MediaRowTextContent({
  title,
  subtitle,
  badgeLabel,
  warningLabel,
  subtitleAction,
  native,
}: MediaRowTextContentProps) {
  const titleText = (
    <Text
      fontWeight={tokens.typography.fontWeight.semibold}
      accessible={native ? false : undefined}
      importantForAccessibility={native ? "no-hide-descendants" : undefined}
      pointerEvents={native ? "none" : undefined}
    >
      {title}
    </Text>
  );
  return (
    <>
      {/* The warning indicator (#948) sits beside the title when
        the caller supplies a warningLabel: the DS WarningIcon at
        16px in the warning ramp's text ink (the Alert severity
        ink), decorative — the label folded into the text link's
        accessible name carries the meaning. The row wrapper
        needs no decorative props of its own: the title text
        carries them and the icon is decorative by default. On
        native the row is pointer-transparent like the badge row,
        so hit testing falls through to the overlay. */}
      {warningLabel ? (
        <Row middle gap="xs" pointerEvents={native ? "none" : undefined}>
          {titleText}
          <WarningIcon size={16} color={tokens.colors.warning.warning8} />
        </Row>
      ) : (
        titleText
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
}
