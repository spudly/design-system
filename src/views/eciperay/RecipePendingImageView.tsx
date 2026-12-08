import { Button } from "../../widgets/actions/Button.js";
import { Thumbnail } from "../../widgets/data/Thumbnail.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";
import { useVoice } from "../../voice/index.js";

export type RecipePendingImageViewProps = {
  /** The pending selection's preview URI: the host's picked
   * asset, not yet applied to the recipe. */
  imageUri: string;
  /** The dialog's title. Defaults to the voice object's
   * recipePendingImageView title (#539). */
  title?: string;
  /** Bare intent: use the pending selection as the recipe
   * image. The host uploads / applies it and clears the
   * pending state, which unmounts this view. */
  onUse: () => void;
  /** Bare intent: crop the pending selection first. Renders
   * the crop action only when provided — the host provides
   * it only once the picked asset's dimensions are known,
   * so crop rectangles are always in real pixels. */
  onCrop?: () => void;
  /** Bare intent: discard the pending selection. Dialog
   * dismissal (Escape, overlay, request-close) reports here
   * too — dismissing the dialog is discarding the selection,
   * the host modal's own request-close behavior. */
  onDiscard: () => void;
};

/**
 * RecipePendingImageView (#1056): the recipe form's
 * pending-image dialog — the picked asset's preview with its
 * use / crop / discard decision, as an internal view
 * RecipeFormPage renders from its `pendingImage` data prop.
 * It replaces the host's hand-built Modal in eciperay's
 * RecipeForm (the pending-selection flow, #406): the DS image
 * view never sees a pending selection, and until this view
 * the decision dialog stayed host-side with Tamagui chrome
 * and a styled preview frame.
 *
 * Presence is the open state, the data-prop pattern: the
 * host mounts the view (through the page prop) exactly while
 * a selection is pending, so the dialog renders open and
 * every exit is one of the intents — use applies the
 * selection, crop hands it to the crop flow, and discard
 * (including dialog dismissal) clears it. The view owns no
 * state and no image handling: the asset's URI crosses as
 * data, the preview renders through Thumbnail's hero
 * treatment, and what happens to the asset stays with the
 * host, exactly as the #124 image contract drew it.
 */
export function RecipePendingImageView({
  imageUri,
  title: titleProp,
  onUse,
  onCrop,
  onDiscard,
}: RecipePendingImageViewProps) {
  const voice = useVoice();
  const title = titleProp ?? voice.recipePendingImageView.title;
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) {
          onDiscard();
        }
      }}
      title={title}
      actions={
        <>
          <Button variant="primary" onPress={onUse}>
            {voice.recipePendingImageView.useLabel}
          </Button>
          {onCrop ? (
            <Button variant="secondary" onPress={onCrop}>
              {voice.recipePendingImageView.cropLabel}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            accessibilityLabel={voice.recipePendingImageView.discardAccessibilityLabel}
            onPress={onDiscard}
          >
            {voice.recipePendingImageView.discardLabel}
          </Button>
        </>
      }
    >
      <Thumbnail
        src={imageUri}
        variant="hero"
        accessibilityLabel={voice.recipePendingImageView.previewLabel}
      />
    </Dialog>
  );
}
