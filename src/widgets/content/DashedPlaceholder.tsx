import type { ReactNode } from "react";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/tokens.js";

export type DashedPlaceholderProps = {
  /** Content rendered inside the dashed outline — typically a prompt or an action standing in for content that is not there yet. */
  children: ReactNode;
};

/**
 * The dashed empty-state box (#698 tranche 3): a dashed,
 * recessed frame that stands where content will go (an
 * image field with no image yet) — medium radius, dashed
 * border, recessed fill, generous vertical padding, its
 * hint line centered. The frame lives here so views render
 * the empty state without styling a box themselves.
 */
export function DashedPlaceholder({ children }: DashedPlaceholderProps) {
  return (
    <Col
      center
      overflow="hidden"
      borderRadius="$radiusMd"
      borderWidth={2}
      borderStyle="dashed"
      borderColor={tokens.colors.gray.gray4}
      backgroundColor={tokens.colors.gray.gray1}
      py="xl"
    >
      {children}
    </Col>
  );
}
