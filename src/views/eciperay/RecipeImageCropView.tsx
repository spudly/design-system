/* eslint-disable max-lines -- single cohesive view component (frame geometry, responder forwarding, and render in one definition); splitting it would scatter one component across files (#902 T4) */
import type { GestureResponderHandlers, LayoutChangeEvent } from "react-native";
// eslint-disable-next-line design-system/no-page-styling -- the crop frame is a widget-grade surface with no DS primitive: the styled full-bleed image and the percentage-positioned box/handle render on tamagui's View, whose inset props are real insets (the DS Col's are alignment props); all other composition uses DS widgets
import { Image, styled, View } from "tamagui";
import type { GetProps } from "tamagui";

import { tokens } from "../../tokens/index.js";
import { platformAccessibilityProps } from "../../widgets/accessibility.js";
import { Button } from "../../widgets/actions/Button.js";
import { ButtonRow } from "../../widgets/actions/ButtonRow.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Col } from "../../widgets/layout/Col.js";
import type { ColProps } from "../../widgets/layout/Col.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";
import { useVoice } from "../../voice/index.js";

/**
 * A crop rectangle in the image's own pixels: the host's
 * crop state crosses in image space and the view renders it
 * in frame percentages, so the geometry the user sees is
 * always the geometry the host will apply.
 */
export type RecipeCropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** The four nudge directions the crop box can move in; the
 * step size is the host's (a fraction of the image's
 * dimensions), reported as this direction intent. */
export type RecipeCropNudgeDirection = "left" | "right" | "up" | "down";

const StyledCropImage = styled(Image, {
  name: "RecipeCropImage",

  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  // The explicit fill size matters on web, where the image
  // element otherwise renders at its natural size and
  // overflows the frame (the Thumbnail styled images carry
  // explicit dimensions for the same reason).
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

/**
 * The pan-handler bag as Tamagui's View types it: Tamagui's view
 * props still type responder handlers against the pre-0.89 event
 * shape, while react-native 0.89 generates its own event types.
 * The runtime handlers are identical, so the casts at the spread
 * sites bridge the two typings until Tamagui regenerates against
 * 0.89.
 */
type TamaguiGestureResponderHandlers = Pick<
  GetProps<typeof View>,
  keyof GestureResponderHandlers
>;

export type RecipeImageCropViewProps = {
  /** The image being cropped: the pending selection's URI. */
  imageUri: string;
  /** The image's natural width in pixels: the crop frame's
   * aspect ratio and the crop rectangle's horizontal scale. */
  imageWidth: number;
  /** The image's natural height in pixels: the crop
   * rectangle's vertical scale. */
  imageHeight: number;
  /** The current crop rectangle, in image pixels. */
  cropRect: RecipeCropRect;
  /** A host-reported crop failure, rendered as an error
   * alert above the apply row. */
  error?: string | null;
  /** Crop application in flight: the apply action reads
   * its busy label, every action disables, and dismissal is
   * swallowed — a back press mid-crop must not deliver the
   * original while the crop is still applying. */
  isBusy?: boolean;
  /** The dialog's title. Defaults to the voice object's
   * recipeImageCropView title (#539). */
  title?: string;
  /**
   * The host's move-gesture handlers (its PanResponder's
   * panHandlers), spread onto the crop box. The host owns
   * the gesture interpretation — drag deltas scaled by the
   * frame size it records through `onFrameLayout` — and the
   * result crosses back as a new `cropRect`; the view owns
   * only the box and the forwarding, the SwipeShellView
   * responder boundary.
   */
  movePanHandlers?: GestureResponderHandlers;
  /** The host's resize-gesture handlers, spread onto the
   * crop box's corner handle. Same boundary as
   * `movePanHandlers`. */
  resizePanHandlers?: GestureResponderHandlers;
  /** The crop frame's layout: the host records the frame's
   * size so its gesture math can scale screen points into
   * image pixels. */
  onFrameLayout?: (event: LayoutChangeEvent) => void;
  /** Nudge intent: move the crop box one step in the named
   * direction. Renders the four move actions only when
   * provided. */
  onNudge?: (direction: RecipeCropNudgeDirection) => void;
  /** Grow intent: enlarge the crop box one step. Renders
   * the grow action only when provided. */
  onGrow?: () => void;
  /** Shrink intent: reduce the crop box one step. Renders
   * the shrink action only when provided. */
  onShrink?: () => void;
  /** Bare intent: apply the current crop rectangle. */
  onApply: () => void;
  /** Bare intent: abandon the crop and return to the
   * pending selection. Dialog dismissal reports here too,
   * except while `isBusy`. */
  onCancel: () => void;
};

/**
 * RecipeImageCropView (#1056): the recipe form's image-crop
 * dialog — the full-bleed image in its aspect frame, the
 * crop box over it with its corner resize handle, the move
 * and resize buttons, the crop error, and the apply / cancel
 * actions — as an internal view RecipeFormPage renders from
 * its `imageCrop` data prop. It replaces the host's
 * hand-built Modal in eciperay's RecipeForm, the source of
 * most of that file's inline styles: the frame's runtime
 * aspect ratio, the image fill, and the box's percentage
 * geometry were all inline-styled host-side.
 *
 * The geometry contract is semantic: the image's natural
 * dimensions and the crop rectangle cross in image pixels,
 * and the view derives the frame's aspect ratio and the
 * box's percentage position and size from them — no style
 * crosses. The gestures stay with the host under the
 * responder boundary: its PanResponders are created against
 * its own crop state, so their handler bags forward through
 * `movePanHandlers` / `resizePanHandlers` onto the box and
 * handle, and the frame's measured size crosses back
 * through `onFrameLayout` for the host's scaling math. The
 * button intents are semantic directions and steps; the
 * step size (a fraction of the image) is the host's. The box
 * and its handle render on Tamagui's View rather than the
 * DS Col because Col's left / top / right / bottom props
 * are alignment props, not insets — the Slider ticks
 * position by percentage on View for the same reason.
 * Presence is the open state, the data-prop pattern, and
 * while a crop is applying, dismissal is locked (the
 * ConfirmActionView pending pattern) so the original cannot
 * be delivered out from under an in-flight crop.
 */
export function RecipeImageCropView({
  imageUri,
  imageWidth,
  imageHeight,
  cropRect,
  error,
  isBusy = false,
  title: titleProp,
  movePanHandlers,
  resizePanHandlers,
  onFrameLayout,
  onNudge,
  onGrow,
  onShrink,
  onApply,
  onCancel,
}: RecipeImageCropViewProps) {
  const voice = useVoice();
  const copy = voice.recipeImageCropView;
  const title = titleProp ?? copy.title;
  const aspectRatio = imageWidth > 0 && imageHeight > 0 ? imageWidth / imageHeight : 4 / 3;
  const percentX = imageWidth > 0 ? 100 / imageWidth : 0;
  const percentY = imageHeight > 0 ? 100 / imageHeight : 0;
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next && !isBusy) {
          onCancel();
        }
      }}
      title={title}
      description={copy.instructions}
      actions={
        <>
          <Button variant="secondary" disabled={isBusy} onPress={onCancel}>
            {copy.cancelLabel}
          </Button>
          <Button variant="primary" disabled={isBusy} onPress={onApply}>
            {isBusy ? copy.applyingLabel : copy.applyLabel}
          </Button>
        </>
      }
    >
      <Col gap="m">
        <Col
          position="relative"
          width="100%"
          aspectRatio={aspectRatio}
          backgroundColor={tokens.colors.gray.gray2}
          // Tamagui's view props still type onLayout against the pre-0.89
          // event shape (see TamaguiGestureResponderHandlers above), so
          // the host's 0.89-typed handler needs this cast to cross.
          {...(onFrameLayout ? { onLayout: onFrameLayout as ColProps["onLayout"] } : {})}
        >
          <StyledCropImage
            src={imageUri}
            {...platformAccessibilityProps({
              accessible: true,
              accessibilityRole: "image",
              accessibilityLabel: copy.imageLabel,
            })}
          />
          <View
            position="absolute"
            left={`${cropRect.x * percentX}%`}
            top={`${cropRect.y * percentY}%`}
            width={`${cropRect.width * percentX}%`}
            height={`${cropRect.height * percentY}%`}
            borderWidth={2}
            borderColor={tokens.colors.primary.primary7}
            {...platformAccessibilityProps({ accessibilityLabel: copy.cropAreaLabel })}
            // Cast per TamaguiGestureResponderHandlers above: the host's
            // handlers are react-native 0.89-typed, Tamagui's View props
            // still expect the pre-0.89 event shape.
            {...((movePanHandlers as TamaguiGestureResponderHandlers | undefined) ?? {})}
          >
            <View
              position="absolute"
              right={-10}
              bottom={-10}
              width={24}
              height={24}
              borderRadius={6}
              backgroundColor={tokens.colors.primary.primary7}
              {...platformAccessibilityProps({ accessibilityLabel: copy.resizeHandleLabel })}
              // Same cast as the move handlers above, for the same reason.
              {...((resizePanHandlers as TamaguiGestureResponderHandlers | undefined) ?? {})}
            />
          </View>
        </Col>
        {onNudge || onGrow || onShrink ? (
          <ButtonRow>
            {onNudge ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={copy.moveLeftAccessibilityLabel}
                  disabled={isBusy}
                  onPress={() => {
                    onNudge("left");
                  }}
                >
                  {copy.moveLeftLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={copy.moveRightAccessibilityLabel}
                  disabled={isBusy}
                  onPress={() => {
                    onNudge("right");
                  }}
                >
                  {copy.moveRightLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={copy.moveUpAccessibilityLabel}
                  disabled={isBusy}
                  onPress={() => {
                    onNudge("up");
                  }}
                >
                  {copy.moveUpLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={copy.moveDownAccessibilityLabel}
                  disabled={isBusy}
                  onPress={() => {
                    onNudge("down");
                  }}
                >
                  {copy.moveDownLabel}
                </Button>
              </>
            ) : null}
            {onGrow ? (
              <Button
                variant="secondary"
                size="sm"
                accessibilityLabel={copy.growAccessibilityLabel}
                disabled={isBusy}
                onPress={onGrow}
              >
                {copy.growLabel}
              </Button>
            ) : null}
            {onShrink ? (
              <Button
                variant="secondary"
                size="sm"
                accessibilityLabel={copy.shrinkAccessibilityLabel}
                disabled={isBusy}
                onPress={onShrink}
              >
                {copy.shrinkLabel}
              </Button>
            ) : null}
          </ButtonRow>
        ) : null}
        {error ? <Alert severity="error" message={error} /> : null}
      </Col>
    </Dialog>
  );
}
