import type { ReactNode } from "react";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";

export type PositionedOverlayProps = {
  /** The surface the overlay sits on (an image, a card). */
  children: ReactNode;
  /** The overlaid content, anchored to the surface's top-right
   * corner at the standard inset. Omit (or pass null) to render
   * the surface alone. */
  overlay?: ReactNode;
};

/**
 * A surface with content overlaid on its top-right corner
 * (#1067): the relative frame and the absolute anchor live
 * here so pages compose the pattern with data only (the
 * DiscoveryCard overlay treatment, generalized). The inset is
 * the overlay's own — spacing step 3 — and the overlay content
 * is never clipped by the surface: it renders as a sibling
 * above it, not inside it.
 */
export function PositionedOverlay({ children, overlay }: PositionedOverlayProps) {
  return (
    <Col position="relative">
      {children}
      {overlay ? (
        <Col position="absolute" style={{ top: tokens.spacing[3], right: tokens.spacing[3] }}>
          {overlay}
        </Col>
      ) : null}
    </Col>
  );
}
