import type { ReactNode } from "react";
import { YStack } from "tamagui";

/**
 * The loading-overlay story frame (#278, shared #979 final
 * tranche): the skeleton variant of a surface rendered over
 * the loaded surface at reduced opacity, so a story can verify
 * the skeleton reproduces the original's shape and size. The
 * loaded surface is `children`; the skeleton is `overlay`.
 */
export function SkeletonOverlayFrame({
  children,
  overlay,
}: {
  children: ReactNode;
  overlay: ReactNode;
}): ReactNode {
  return (
    <YStack position="relative" maxWidth={430} padding="$4">
      {children}
      <YStack
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
        padding="$4"
      >
        {overlay}
      </YStack>
    </YStack>
  );
}
