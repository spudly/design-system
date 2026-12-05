/* eslint-disable max-lines -- single cohesive overlay component (frame, crop box, handle, and actions in one definition); splitting it would scatter one component across files (#902 T4) */
// eslint-disable-next-line design-system/no-page-styling -- the view imports tamagui's Image only for the full-bleed photo inside its own frame, alongside the DS widgets it composes; no semantic page styling (the RecipeIngredientsPanel precedent)
import { Image } from "tamagui";

import { Button } from "../../widgets/actions/Button.js";
import { ButtonRow } from "../../widgets/actions/ButtonRow.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { platformAccessibilityProps } from "../../widgets/accessibility.js";
import { Col } from "../../widgets/layout/Col.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";
import { tokens } from "../../tokens/index.js";
import { useVoice } from "../../voice/index.js";

/**
 * The crop rectangle as percentages (0–100) of the frame:
 * `x` / `y` are the box's left / top edges and `width` /
 * `height` its size, each relative to the frame's matching
 * dimension. Percentages are the crop STATE — where the
 * host's crop currently sits — not a styling choice: the
 * host computes them from its crop state and folds drag
 * and button intents back into a new rectangle.
 */
export type RecipeImageCropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** A nudge direction for the move intents. */
export type RecipeImageCropMoveDirection = "up" | "down" | "left" | "right";

/** A size direction for the resize intents. */
export type RecipeImageCropResizeDirection = "grow" | "shrink";

/**
 * A PanResponder's handler bag (the `panHandlers` from
 * `PanResponder.create(...)`), forwarded verbatim onto the
 * crop box or the resize handle. Deliberately untyped at
 * this boundary, on the DragActivatorView precedent: the
 * DS takes no gesture-library dependency and does not model
 * the responder prop shapes, so the host spreads what its
 * PanResponder gives it and this view forwards it untouched.
 * Gesture interpretation stays host-side; only the surface
 * the gestures land on is the DS's.
 */
export type RecipeImageCropPanHandlers = Record<string, unknown>;

export type RecipeImageCropViewProps = {
  /** Whether the crop modal is showing. */
  open: boolean;
  /**
   * Reports dismissal requests from the dialog primitive
   * (Escape, overlay press). The explicit Cancel action is
   * the `onCancel` intent; a dismissal carries no decision,
   * so the host folds it into its own crop-state handling.
   */
  onOpenChange: (open: boolean) => void;
  /** The image being cropped, shown full-bleed in the frame. */
  imageUri: string;
  /**
   * The frame's aspect ratio (width / height) at runtime —
   * the image's own ratio, supplied by the host because the
   * crop geometry is only meaningful against the frame the
   * host measured.
   */
  imageAspectRatio: number;
  /** The crop rectangle, as percentages of the frame. */
  cropRect: RecipeImageCropRect;
  /**
   * The host PanResponder's handlers for dragging the crop
   * box itself (the move gesture), forwarded onto the box.
   * Omit when the host offers no drag move — the move
   * buttons still report the same intent.
   */
  cropBoxPanHandlers?: RecipeImageCropPanHandlers | undefined;
  /**
   * The host PanResponder's handlers for dragging the
   * resize handle, forwarded onto the handle. Omit when
   * the host offers no drag resize — the resize buttons
   * still report the same intent.
   */
  resizeHandlePanHandlers?: RecipeImageCropPanHandlers | undefined;
  /** Host-reported crop failure, rendered as error text below the frame. */
  error?: string | null;
  /** The modal's title. Defaults to the voice object's recipeImageCropView title (#539). */
  title?: string;
  /** The image's accessible name. Defaults to the voice object's recipeImageCropView image label (#539). */
  imageLabel?: string;
  /** The crop box's accessible name. Defaults to the voice object's recipeImageCropView crop box label (#539). */
  cropBoxLabel?: string;
  /** The resize handle's accessible name. Defaults to the voice object's recipeImageCropView resize handle label (#539). */
  resizeHandleLabel?: string;
  /** The move-up action's label. Defaults to the voice object's recipeImageCropView move-up label (#539). */
  moveUpLabel?: string;
  /** The move-down action's label. Defaults to the voice object's recipeImageCropView move-down label (#539). */
  moveDownLabel?: string;
  /** The move-left action's label. Defaults to the voice object's recipeImageCropView move-left label (#539). */
  moveLeftLabel?: string;
  /** The move-right action's label. Defaults to the voice object's recipeImageCropView move-right label (#539). */
  moveRightLabel?: string;
  /** The grow action's label. Defaults to the voice object's recipeImageCropView grow label (#539). */
  growLabel?: string;
  /** The shrink action's label. Defaults to the voice object's recipeImageCropView shrink label (#539). */
  shrinkLabel?: string;
  /** The confirm action's label. Defaults to the voice object's recipeImageCropView confirm label (#539). */
  confirmLabel?: string;
  /** The cancel action's label. Defaults to the voice object's recipeImageCropView cancel label (#539). */
  cancelLabel?: string;
  /** Bare intent: apply the current crop rectangle to the image. */
  onConfirm: () => void;
  /** Bare intent: abandon the crop and close the overlay. */
  onCancel: () => void;
  /**
   * Nudge intent: move the crop box one step in `direction`.
   * Renders the four move buttons only when provided — a
   * host whose crop moves by drag alone omits it.
   */
  onMoveCrop?: ((direction: RecipeImageCropMoveDirection) => void) | undefined;
  /**
   * Size intent: grow or shrink the crop box one step.
   * Renders the two resize buttons only when provided.
   */
  onResizeCrop?: ((direction: RecipeImageCropResizeDirection) => void) | undefined;
};

/**
 * RecipeImageCropView (#1056): the image-crop overlay
 * surface — the modal eciperay's RecipeForm hand-built
 * host-side (~RecipeForm.tsx:1600) with inline styles: a
 * frame at the image's runtime aspect ratio, the image
 * full-bleed, a crop box positioned and sized in runtime
 * percentages of the crop rectangle, a resize handle,
 * PanResponder handlers, move / resize buttons, and
 * crop-error text. No DS surface owned any of that, so the
 * host carried four of its six adoption-time inline styles
 * here; this view owns the surface so the host mounts it
 * from @spudly/ui and supplies only crop geometry and
 * intents.
 *
 * The view owns the whole modal rendering, composed from
 * the DS Dialog (focus trapping, dismissal, and focus
 * restoration are the primitive's), the internal Button
 * for the actions, and the DS Alert for the crop error.
 * The frame, the full-bleed image, and the crop box are
 * the surface's own geometry, fixed by what the surface
 * is: the only values that cross are the runtime aspect
 * ratio and the crop rectangle's percentages — crop state,
 * not styling — and they are applied here, inside the DS.
 * The view accepts no styling props.
 *
 * The behavior split is the standing one: the host keeps
 * crop BEHAVIOR — its PanResponder, the drag math, the
 * step sizes for the button intents, and the crop itself
 * stay host-side. The host's PanResponder handler bags
 * forward verbatim onto the crop box (move) and the
 * resize handle, on the SwipeShellView / DragActivatorView
 * forwarding contract, and the buttons report the same
 * move / resize intents for hosts and users who do not
 * drag. Confirm and Cancel are bare intents; the host
 * folds the confirmed rectangle into its image pipeline.
 */
export function RecipeImageCropView({
  open,
  onOpenChange,
  imageUri,
  imageAspectRatio,
  cropRect,
  cropBoxPanHandlers,
  resizeHandlePanHandlers,
  error,
  title: titleProp,
  imageLabel: imageLabelProp,
  cropBoxLabel: cropBoxLabelProp,
  resizeHandleLabel: resizeHandleLabelProp,
  moveUpLabel: moveUpLabelProp,
  moveDownLabel: moveDownLabelProp,
  moveLeftLabel: moveLeftLabelProp,
  moveRightLabel: moveRightLabelProp,
  growLabel: growLabelProp,
  shrinkLabel: shrinkLabelProp,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  onConfirm,
  onCancel,
  onMoveCrop,
  onResizeCrop,
}: RecipeImageCropViewProps) {
  const voice = useVoice();
  const cropVoice = voice.recipeImageCropView;
  const title = titleProp ?? cropVoice.title;
  const imageLabel = imageLabelProp ?? cropVoice.imageLabel;
  const cropBoxLabel = cropBoxLabelProp ?? cropVoice.cropBoxLabel;
  const resizeHandleLabel = resizeHandleLabelProp ?? cropVoice.resizeHandleLabel;
  const moveUpLabel = moveUpLabelProp ?? cropVoice.moveUpLabel;
  const moveDownLabel = moveDownLabelProp ?? cropVoice.moveDownLabel;
  const moveLeftLabel = moveLeftLabelProp ?? cropVoice.moveLeftLabel;
  const moveRightLabel = moveRightLabelProp ?? cropVoice.moveRightLabel;
  const growLabel = growLabelProp ?? cropVoice.growLabel;
  const shrinkLabel = shrinkLabelProp ?? cropVoice.shrinkLabel;
  const confirmLabel = confirmLabelProp ?? cropVoice.confirmLabel;
  const cancelLabel = cancelLabelProp ?? cropVoice.cancelLabel;
  const hasButtonIntents = onMoveCrop !== undefined || onResizeCrop !== undefined;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      actions={
        <>
          <Button variant="secondary" size="sm" onPress={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="primary" size="sm" onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Col gap="m">
        <Col
          position="relative"
          width="100%"
          aspectRatio={imageAspectRatio}
          overflow="hidden"
          borderRadius={tokens.radii.lg}
          backgroundColor={tokens.colors.gray.gray10}
        >
          <Image
            src={imageUri}
            position="absolute"
            top={0}
            left={0}
            width="100%"
            height="100%"
            objectFit="cover"
            {...platformAccessibilityProps({
              accessible: true,
              accessibilityRole: "image",
              accessibilityLabel: imageLabel,
            })}
          />
          <Col
            position="absolute"
            borderWidth={2}
            borderColor={tokens.colors.gray.gray1}
            // eslint-disable-next-line design-system/no-page-styling -- the crop rectangle's own percentages: crop-state values the host supplies as semantic props, applied inside the DS surface that owns them; the layout primitives' left / top props are alignment props, not offsets, and no layout-widget prop expresses a percentage offset (the FeedbackBubbleView anchor-offset precedent)
            style={{
              left: `${cropRect.x}%`,
              top: `${cropRect.y}%`,
              width: `${cropRect.width}%`,
              height: `${cropRect.height}%`,
            }}
            {...platformAccessibilityProps({
              accessible: true,
              accessibilityLabel: cropBoxLabel,
            })}
            {...cropBoxPanHandlers}
          >
            <Col
              position="absolute"
              width={24}
              height={24}
              borderTopLeftRadius={tokens.radii.sm}
              backgroundColor={tokens.colors.gray.gray1}
              // eslint-disable-next-line design-system/no-page-styling -- the handle's corner anchor inside the crop box; the layout primitives' right / bottom props are alignment props, not offsets (the FeedbackBubbleView anchor-offset precedent)
              style={{ right: 0, bottom: 0 }}
              {...platformAccessibilityProps({
                accessible: true,
                accessibilityLabel: resizeHandleLabel,
              })}
              {...resizeHandlePanHandlers}
            />
          </Col>
        </Col>
        {hasButtonIntents ? (
          <>
            {onMoveCrop ? (
              <ButtonRow>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onMoveCrop("up");
                  }}
                >
                  {moveUpLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onMoveCrop("down");
                  }}
                >
                  {moveDownLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onMoveCrop("left");
                  }}
                >
                  {moveLeftLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onMoveCrop("right");
                  }}
                >
                  {moveRightLabel}
                </Button>
              </ButtonRow>
            ) : null}
            {onResizeCrop ? (
              <ButtonRow>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onResizeCrop("grow");
                  }}
                >
                  {growLabel}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    onResizeCrop("shrink");
                  }}
                >
                  {shrinkLabel}
                </Button>
              </ButtonRow>
            ) : null}
          </>
        ) : null}
        {error ? <Alert severity="error" message={error} /> : null}
      </Col>
    </Dialog>
  );
}
