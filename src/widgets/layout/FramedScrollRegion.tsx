import type { ReactNode } from "react";
import { ScrollView } from "tamagui";

import { tokens } from "../../tokens/tokens.js";

import { Col } from "./Col.js";

export type FramedScrollRegionProps = {
  /**
   * Loading state (#278): the frame's border turns
   * transparent — no visible hairline around the skeleton
   * rows the region renders while loading.
   */
  loading?: boolean;
  /** The scrollable content rendered inside the bordered frame. */
  children: ReactNode;
};

/**
 * A bounded scroll region in a bordered frame (#698
 * tranche 3): the scrollable list a picker frames with a
 * hairline border and the extra-large radius, capped at
 * 256px tall — beyond that the list scrolls inside its
 * frame instead of growing the view. The frame and the
 * cap live here so views compose the region without
 * rendering a layout primitive or a raw ScrollView.
 */
export function FramedScrollRegion({ loading = false, children }: FramedScrollRegionProps) {
  return (
    <Col
      borderWidth={1}
      borderColor={loading ? "transparent" : tokens.colors.gray.gray3}
      borderRadius="$radiusXl"
      maxHeight={256}
      overflow="hidden"
    >
      <ScrollView>{children}</ScrollView>
    </Col>
  );
}
