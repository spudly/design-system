import type { ReactNode } from "react";
import { YStack } from "tamagui";

import { Col } from "../layout/Col.js";
import type { LayoutSize } from "../layout.js";

/**
 * The loading-overlay story frame (#278, shared #979 final
 * tranche; generalized for the stories lint burn-down,
 * #1036): the skeleton variant of a surface rendered over
 * the loaded surface at reduced opacity, so a story can verify
 * the skeleton reproduces the original's shape and size. The
 * loaded surface is `children`; the skeleton is `overlay`.
 * The frame's sizing props carry the demo frame each story
 * needs (a page fills its viewport, a card caps its width);
 * `p` pads the loaded surface, and `overlayPadded` pads the
 * skeleton layer the same way when the story's raw frame did
 * (the #979 sites) so the two layers stay aligned.
 */
export function SkeletonOverlayFrame({
  children,
  overlay,
  width,
  maxWidth,
  height,
  p,
  overlayPadded,
}: {
  /** The loaded surface, rendered underneath as the skeleton's shape reference. */
  children: ReactNode;
  /** The skeleton variant of the surface, layered over the loaded surface at reduced opacity so the two shapes can be compared. */
  overlay: ReactNode;
  /** Frame width, when the story's raw frame set one. */
  width?: number | string;
  /** Frame max width, when the story's raw frame set one. */
  maxWidth?: number | string;
  /** Frame height, when the story's raw frame set one. */
  height?: number | string;
  /** Uniform padding on the loaded surface's frame, in the layout t-shirt sizes. */
  p?: LayoutSize;
  /** Pad the skeleton layer with the same `$4` the #979 raw frames carried, so its content aligns with the padded loaded surface. */
  overlayPadded?: boolean;
}): ReactNode {
  return (
    <Col
      position="relative"
      {...(width === undefined ? {} : { width })}
      {...(maxWidth === undefined ? {} : { maxWidth })}
      {...(height === undefined ? {} : { height })}
      {...(p === undefined ? {} : { p })}
    >
      {children}
      {/* eslint-disable-next-line design-system/no-direct-stacks -- story-only overlay layer; absolute positioning over the loaded surface, not a layout stack */}
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
        padding={overlayPadded ? "$4" : undefined}
      >
        {overlay}
      </YStack>
    </Col>
  );
}
