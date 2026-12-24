import type { ReactNode } from "react";
import { View } from "tamagui";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";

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
 * inset is spacing step 1 (4px) from the right edge, so
 * the overlay sits tight to the corner and reads as
 * anchored to it rather than floating in the surface
 * (Stephen's PR #1071 review, 2026-12-06: step 8's 32px
 * floated the stars too far from the corner; #1086: step
 * 3's 12px still sat too far in). The top anchor is
 * offset one step ABOVE the surface (-4px) so the
 * glyphs' VISIBLE top inset equals their visible right
 * inset (Stephen's PR #1089 review, 2026-12-07: "the
 * distance to the top should be the same as the distance
 * to the right"): with both anchors at +4px the star
 * row's own clearance — the press target's vertical
 * centering plus the glyph line box's top bearing, ~8px
 * the glyphs' right bearing does not have — left the
 * visible top distance (~17px) about double the visible
 * right distance (~9px), measured on the rendered story.
 * Shifting the anchor up by two steps (from +4px to
 * -4px) brings the visible distances into equality
 * while the glyphs themselves stay fully inside the
 * surface. The overlay content renders as a sibling
 * above the surface, never inside it.
 */
export function PositionedOverlay({ children, overlay }: PositionedOverlayProps) {
  return (
    <Col position="relative">
      {children}
      {overlay ? (
        <View position="absolute" top={-tokens.spacing[1]} right={tokens.spacing[1]}>
          {overlay}
        </View>
      ) : null}
    </Col>
  );
}
