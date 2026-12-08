import type { ReactNode } from "react";
import { Sheet, styled } from "tamagui";

import { Col } from "../layout/Col.js";
import { tokens } from "../../tokens/index.js";
import { Text } from "../data/Text.js";

const StyledSheetOverlay = styled(Sheet.Overlay, {
  name: "BottomSheetOverlay",

  backgroundColor: tokens.colors.gray.gray10,
  opacity: 0.5,
});

const StyledSheetHandle = styled(Sheet.Handle, {
  name: "BottomSheetHandle",

  backgroundColor: tokens.colors.gray.gray5,
  width: 48,
  height: 5,
  borderRadius: tokens.radii.full,
  alignSelf: "center",
  marginTop: tokens.spacing[2],
});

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
  /** Whether the sheet is shown. Controlled — the host owns it and updates it from `onOpenChange`. */
  open: boolean;
  /** Called when the sheet asks to open or close — an overlay tap or a swipe down asks to close — so the host can update `open`. */
  onOpenChange: (open: boolean) => void;
  /** The sheet's heading, doubling as its accessible name. */
  title: string;
  /** The sheet's content, rendered below the title in order; the host supplies its own close control here if it needs one. */
  children: ReactNode;
};

/**
 * A modal bottom sheet (#1067): a Tamagui Sheet anchored to
 * the screen's bottom edge, snap-to-fit its content, dismissed
 * by the overlay, a swipe down, or the host's own close
 * control in the children. The overlay carries the Dialog
 * scrim (gray10 at half opacity) so the dismissal affordance
 * reads, and the panel's top carries the gray drag handle
 * the approved reference shows (Stephen's PR #1071 comments,
 * 2026-12-06) — rendered INSIDE the sheet container, as the
 * panel surface's first child, so the grabber sits within
 * the sheet's own top surface rather than floating above
 * its top edge (#1088); it stays a Sheet.Handle, so the
 * sheet's drag-to-dismiss gesture still binds to it.
 * Controlled via `open` /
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
      <StyledSheetOverlay />
      <StyledSheetContainer>
        <StyledSheetHandle />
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
