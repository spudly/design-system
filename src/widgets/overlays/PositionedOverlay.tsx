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
 * inset is spacing step 3 (12px) from both edges: deep
 * enough that every overlay row sits fully inside the
 * surface with clear space from the top/right sides, and
 * close enough to the corner to read as corner-anchored
 * (Stephen's PR #1071 review, 2026-12-06: step 8's 32px
 * floated the stars too far from the corner). The overlay
 * content renders as a sibling above the surface, never
 * inside it.
 */
export function PositionedOverlay({ children, overlay }: PositionedOverlayProps) {
  return (
    <Col position="relative">
      {children}
      {overlay ? (
        <View position="absolute" top={tokens.spacing[3]} right={tokens.spacing[3]}>
          {overlay}
        </View>
      ) : null}
    </Col>
  );
}
