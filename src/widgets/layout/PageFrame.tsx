import type { ReactNode } from "react";
import { View } from "tamagui";

import { ScreenContainer } from "./ScreenContainer.js";

/**
 * Phone-width page frame for the full-page demo stories (#44): the apps
 * are mobile-first, so every page story renders inside the same fixed
 * 430px-wide frame. A fixed frame width is also what keeps the page
 * screenshots comparable run to run — a fluid width would let the
 * capture viewport, not the layout, decide where things wrap.
 * The story canvas, not an inner scroll view, owns the page
 * height, so the screenshot captures the whole page (#547: pages
 * have no inner scroller at all).
 *
 * Story scaffolding, not a widget: it lives in src/widgets so the
 * page directory carries only pages (#119 — the no-page-styling rule
 * scopes src/pages/**, and a styled frame is not a page), it is NOT
 * exported from the components barrel, and it is exercised through
 * the page stories rather than a story of its own.
 */
export function PageFrame({
  children,
  variant,
}: {
  /** The page content rendered inside the fixed phone-width frame. */
  children: ReactNode;
  /** ScreenContainer shell mode — pass "list" for list screens whose
   * content manages its own padding, like the real Recipes screen. */
  variant?: "default" | "padded" | "list" | "auth";
}) {
  return (
    <View width={430} maxWidth="100%">
      {/* The variant spreads conditionally: the repo's
          exactOptionalPropertyTypes rejects an explicit
          undefined variant on the shell's props. */}
      <ScreenContainer {...(variant ? { variant } : {})}>{children}</ScreenContainer>
    </View>
  );
}
