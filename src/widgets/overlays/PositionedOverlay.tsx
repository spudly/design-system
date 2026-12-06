import type { ReactNode } from "react";
import { View } from "tamagui";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";

export type PositionedOverlayProps = {
  /** The surface the overlay sits on (an image, a card). */
  children: ReactNode;
  /** The overlaid content, anchored INSIDE the surface's top-right
   * corner at the standard inset, fully contained by the surface.
   * Omit (or pass null) to render the surface alone. */
  overlay?: ReactNode;
};

/**
 * A surface with content overlaid on its top-right corner
 * (#1067): the relative frame and the absolute anchor live
 * here so pages compose the pattern with data only (the
 * DiscoveryCard overlay treatment, generalized). The anchor
 * is a plain Tamagui View with `position="absolute"` and the
 * top/right insets as direct style props — the DiscoveryCard
 * pattern — NOT a layout Col carrying a `style` object: the
 * Col form's inset did not hold in the rendered page (the
 * hero star rows rendered flush to — and past — the image's
 * right edge on PR #1071, Stephen's review 2026-12-05). The
 * inset is spacing step 8 (32px) from both edges: at step 4
 * (16px) a lone small overlay element — the hero's collapsed
 * single gray star for an unrated recipe — still read as
 * clipped by the hero's top-right corner in the signed-out
 * screenshot on PR #1071, because a single glyph anchored
 * that close to the corner sits on the image's edge instead
 * of visibly inside it; the deeper inset keeps every overlay
 * row fully inside the surface with clear space between it
 * and the top/right sides. The overlay content renders as a
 * sibling above the surface, never inside it.
 */
export function PositionedOverlay({ children, overlay }: PositionedOverlayProps) {
  return (
    <Col position="relative">
      {children}
      {overlay ? (
        <View position="absolute" top={tokens.spacing[8]} right={tokens.spacing[8]}>
          {overlay}
        </View>
      ) : null}
    </Col>
  );
}
