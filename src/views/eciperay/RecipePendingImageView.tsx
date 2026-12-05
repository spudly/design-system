import { Button } from "../../widgets/actions/Button.js";
import { DashedPlaceholder } from "../../widgets/content/DashedPlaceholder.js";
import { Text } from "../../widgets/data/Text.js";
import { Thumbnail } from "../../widgets/data/Thumbnail.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";
import { useVoice } from "../../voice/index.js";

export type RecipePendingImageViewProps = {
  /** Whether the pending-selection modal is showing. */
  open: boolean;
  /**
   * Reports dismissal requests from the dialog primitive
   * (Escape, overlay press). The explicit Discard action is
   * the `onDiscard` intent; a dismissal carries no decision,
   * so the host folds it into its own pending-state handling.
   */
  onOpenChange: (open: boolean) => void;
  /**
   * The pending selection's preview URI; null (or omitted)
   * renders the empty state inside the preview frame and
   * disables the Use and Crop actions — there is no selection
   * to apply or crop. This is the not-yet-applied selection
   * RecipeImageView excludes: it crosses here, and only here,
   * until the host applies it through `onUse`.
   */
  imagePreviewUri?: string | null;
  /** The modal's title. Defaults to the voice object's recipePendingImageView title (#539). */
  title?: string;
  /** The preview image's accessible name. Defaults to the voice object's recipePendingImageView preview label (#539). */
  previewLabel?: string;
  /** The empty state's line, shown while no selection is pending. Defaults to the voice object's recipePendingImageView empty message (#539). */
  emptyMessage?: string;
  /** The Use action's label. Defaults to the voice object's recipePendingImageView use label (#539). */
  useLabel?: string;
  /** The Crop action's label. Defaults to the voice object's recipePendingImageView crop label (#539). */
  cropLabel?: string;
  /** The Discard action's label. Defaults to the voice object's recipePendingImageView discard label (#539). */
  discardLabel?: string;
  /** Bare intent: apply the pending selection as the recipe's image. */
  onUse: () => void;
  /** Bare intent: open the crop flow for the pending selection (the crop overlay itself is a separate surface). */
  onCrop: () => void;
  /** Bare intent: throw the pending selection away without applying it. */
  onDiscard: () => void;
};

/**
 * RecipePendingImageView (#1056): the pending-image selection
 * surface — the modal eciperay's RecipeForm hand-built
 * host-side (~RecipeForm.tsx:1517) around a preview frame
 * styled from recipeImagePreviewStyles.ts, with Use / Crop /
 * Discard actions. RecipeImageView explicitly excludes a
 * pending, not-yet-applied selection ("the host's picker flow
 * owns it"), so no DS surface showed one; this view owns that
 * surface so the host mounts it from @spudly/ui and supplies
 * only the selection's preview URI and the three intents.
 *
 * The view owns the whole modal rendering, composed from the
 * DS Dialog (focus trapping, dismissal, and focus restoration
 * are the primitive's), the Thumbnail hero treatment for the
 * preview frame, the dashed placeholder for the empty state,
 * and the internal Button for the actions — Use primary, Crop
 * secondary, Discard danger. It adds no styling of its own
 * and accepts no styling props: the preview URI and the
 * labels are semantic data, and every visual choice is a
 * fixed property of the surface.
 *
 * The view is controlled and picker-free, on RecipeImageView's
 * #124 contract: picking, cropping, and applying stay with
 * the host, which reports the finished selection back as a
 * new `imagePreviewUri` on RecipeImageView once `onUse` has
 * run. While no selection is pending the Use and Crop actions
 * render disabled — an action the surface cannot perform does
 * not invite activation — while Discard stays available so
 * the modal can always be dismissed with a decision.
 */
export function RecipePendingImageView({
  open,
  onOpenChange,
  imagePreviewUri,
  title: titleProp,
  previewLabel: previewLabelProp,
  emptyMessage: emptyMessageProp,
  useLabel: useLabelProp,
  cropLabel: cropLabelProp,
  discardLabel: discardLabelProp,
  onUse,
  onCrop,
  onDiscard,
}: RecipePendingImageViewProps) {
  const voice = useVoice();
  const title = titleProp ?? voice.recipePendingImageView.title;
  const previewLabel = previewLabelProp ?? voice.recipePendingImageView.previewLabel;
  const emptyMessage = emptyMessageProp ?? voice.recipePendingImageView.emptyMessage;
  const useLabel = useLabelProp ?? voice.recipePendingImageView.useLabel;
  const cropLabel = cropLabelProp ?? voice.recipePendingImageView.cropLabel;
  const discardLabel = discardLabelProp ?? voice.recipePendingImageView.discardLabel;
  const hasSelection = Boolean(imagePreviewUri);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      actions={
        <>
          <Button variant="danger" size="sm" onPress={onDiscard}>
            {discardLabel}
          </Button>
          <Button variant="secondary" size="sm" disabled={!hasSelection} onPress={onCrop}>
            {cropLabel}
          </Button>
          <Button variant="primary" size="sm" disabled={!hasSelection} onPress={onUse}>
            {useLabel}
          </Button>
        </>
      }
    >
      {imagePreviewUri ? (
        <Thumbnail src={imagePreviewUri} variant="hero" accessibilityLabel={previewLabel} />
      ) : (
        <DashedPlaceholder>
          <Text variant="hint">{emptyMessage}</Text>
        </DashedPlaceholder>
      )}
    </Dialog>
  );
}
