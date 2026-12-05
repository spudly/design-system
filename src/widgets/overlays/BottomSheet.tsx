import type { ReactNode } from "react";
import { Sheet, styled } from "tamagui";

import { Col } from "../layout/Col.js";
import { Text } from "../data/Text.js";

const StyledSheetContainer = styled(Sheet.Container, {
  name: "BottomSheetContainer",

  // The sheet's panel surface (the SearchHelpPopover sheet
  // treatment, #995): in Tamagui v3 the sheet's panel IS this
  // container — $surface fill, a border, and the large radius
  // on the corners that meet the screen edge. No padding here:
  // the content column below carries the panel's inset.
  backgroundColor: "$surface",
  borderWidth: 1,
  borderColor: "$borderColor",
  borderTopLeftRadius: "$radiusLg",
  borderTopRightRadius: "$radiusLg",
});

export type BottomSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The sheet's heading, doubling as its accessible name. */
  title: string;
  children: ReactNode;
};

/**
 * A modal bottom sheet (#1067): a Tamagui Sheet anchored to
 * the screen's bottom edge, snap-to-fit its content, dismissed
 * by the overlay, a swipe down, or the host's own close
 * control in the children. Controlled via `open` /
 * `onOpenChange`; the host renders its own trigger and flips
 * `open`. The title renders as the panel's level-2 heading.
 * Focus order inside the sheet follows the children's order.
 */
export function BottomSheet({ open, onOpenChange, title, children }: BottomSheetProps) {
  return (
    <Sheet
      modal
      open={open}
      onOpenChange={onOpenChange}
      snapPointsMode="fit"
      dismissOnSnapToBottom
      aria-label={title}
    >
      <Sheet.Overlay />
      <StyledSheetContainer>
        <Sheet.ScrollView>
          <Col gap="l" p="l">
            <Text variant="subheading" accessibilityRole="header" aria-level={2}>
              {title}
            </Text>
            {children}
          </Col>
        </Sheet.ScrollView>
      </StyledSheetContainer>
    </Sheet>
  );
}
