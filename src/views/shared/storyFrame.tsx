import type { ReactNode } from "react";
// eslint-disable-next-line design-system/no-page-styling -- story-only frame harness, not a shipped page; sizes story canvases with tamagui View directly
import { View, YStack } from "tamagui";

import { tokens } from "../../tokens/tokens.js";

type StoryFrameVariant = "phone" | "dialog" | "banner" | "panel" | "overlayPanel";

type StoryFrameProps = {
  /** The story content rendered inside the 430px phone-width frame. */
  children: ReactNode;
  /**
   * The named frame configuration the story needs — variants, not
   * styling props (DS components own their styles; this story-only
   * helper follows the same rule):
   * - `phone`: fixed 844 height (full-phone views)
   * - `dialog`: fixed 500 height (dialog-shaped views)
   * - `banner`: fixed 300 height (banner views)
   * - `panel`: the standard $4 inset (form/panel views)
   * - `overlayPanel`: $4 inset on the overlay surface color
   *   (views shown over a scrim/backdrop)
   * No variant: the plain 430px column.
   */
  variant?: StoryFrameVariant;
};

const heightFor: Partial<Record<StoryFrameVariant, number>> = {
  phone: 844,
  dialog: 500,
  banner: 300,
};

/**
 * The one shared story frame for view stories (#668): a 430px-wide
 * phone-width column, replacing the per-file `Viewport` helpers that
 * were copy-pasted across every story file. Page stories do not use
 * this — the Storybook preview decorator frames them from the
 * resolved dsViewport (toolbar, story parameter, phone preset) so
 * the viewport toolbar can drive their width.
 */
export function StoryFrame({ children, variant }: StoryFrameProps) {
  const padded = variant === "panel" || variant === "overlayPanel";
  const onOverlay = variant === "overlayPanel";
  return (
    <View
      width={430}
      maxWidth="100%"
      height={variant ? heightFor[variant] : undefined}
      padding={padded ? "$4" : undefined}
      backgroundColor={onOverlay ? tokens.colors.gray.gray10 : undefined}
    >
      {children}
    </View>
  );
}

/**
 * The loading-overlay composition for view stories (#278,
 * shared #979 final tranche): the skeleton variant of a view
 * rendered over the loaded view at reduced opacity, so the
 * story verifies the skeleton reproduces the original's
 * shape and size.
 */
export function StoryLoadingOverlay({
  children,
  overlay,
}: {
  /** The loaded view, rendered as the base layer under the skeleton overlay. */
  children: ReactNode;
  /** The view's skeleton variant, rendered over `children` at reduced opacity so the story can verify the skeleton matches the loaded layout. */
  overlay: ReactNode;
}) {
  return (
    // eslint-disable-next-line design-system/no-direct-stacks -- story-only overlay frame; positions the skeleton layer absolutely over the loaded view, which Row/Col cannot express
    <YStack position="relative">
      {children}
      {/* eslint-disable-next-line design-system/no-direct-stacks -- story-only overlay layer; absolute positioning over the loaded view, not a layout stack */}
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        {overlay}
      </YStack>
    </YStack>
  );
}
