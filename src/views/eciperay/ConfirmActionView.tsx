import type { ReactNode } from "react";

import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { PressAndHoldButton } from "../../widgets/actions/PressAndHoldButton.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";

export type ConfirmActionViewProps = {
  /** Whether the confirmation dialog is open (controlled). */
  open: boolean;
  /** Called with the next open state when the dialog requests a change (e.g. dismissal); the caller updates `open`. */
  onOpenChange: (open: boolean) => void;
  /** The dialog's heading, naming the action being confirmed. */
  title: string;
  /** Optional explanatory text under the title, describing what confirming will do. */
  description?: string;
  /** A failure from the last confirm attempt, shown inside the dialog. */
  error?: string | null;
  /** Text for the confirm button, naming the action it performs. */
  confirmLabel: string;
  /** The confirm button's label while the action runs ("Deleting…"). */
  confirmPendingLabel?: string;
  /** The confirmed action is in flight: the confirm button shows its pending state and the dialog cannot be re-confirmed. */
  pending?: boolean;
  /** Called when the confirm button is pressed; the host runs the confirmed action. */
  onConfirm: () => void;
  /** The confirm button's tone: destructive confirmations are danger (the default). */
  confirmTone?: "danger" | "primary";
  /**
   * The cancel button's label. Omit for a single-action dialog
   * (a notice the user only acknowledges — the confirm button
   * is the only action).
   */
  cancelLabel?: string;
  /** Called when the dialog is cancelled, in addition to the open-state change; omit it when `onOpenChange` alone is enough. */
  onCancel?: () => void;
  /** Optional body content rendered between the description and any error (e.g. a type-to-confirm field, #1177). */
  children?: ReactNode;
  /** Extra disable for the confirm button, beyond `pending` (e.g. a type-to-confirm gate not yet satisfied, #1177). */
  confirmDisabled?: boolean;
  /**
   * When set, the confirm button is a PressAndHoldButton with
   * this hold duration (#1177): an ordinary press never
   * confirms — only a completed hold calls `onConfirm`.
   */
  confirmHoldDurationMs?: number;
};

/**
 * ConfirmActionView (#438 Part 3): the confirmation-dialog
 * shape hosts used to hand-compose from Dialog + Button +
 * Alert (the eciperay audit's coverage disposition for those
 * specifiers) — a Dialog with an optional in-dialog error and
 * a cancel / confirm action row, as a view.
 *
 * The mutation stays with the caller: the view reports the
 * confirm intent and renders the pending and error states it
 * is given. While `pending`, dismissal is locked — the view
 * swallows close requests (Escape, overlay, cancel) without
 * reporting them, exactly as the host dialogs did, so an
 * in-flight destructive action cannot be dismissed out from
 * under its own error surface. Focus trapping, initial focus,
 * and focus restoration are the Dialog's.
 */
export function ConfirmActionView({
  open,
  onOpenChange,
  title,
  description,
  error,
  confirmLabel,
  confirmPendingLabel,
  pending = false,
  onConfirm,
  confirmTone = "danger",
  cancelLabel,
  onCancel,
  children,
  confirmDisabled = false,
  confirmHoldDurationMs,
}: ConfirmActionViewProps) {
  const handleOpenChange = (next: boolean) => {
    if (!next && pending) {
      return;
    }
    onOpenChange(next);
  };
  const handleCancel = () => {
    if (pending) {
      return;
    }
    if (onCancel) {
      onCancel();
    } else {
      onOpenChange(false);
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      {...(description ? { description } : {})}
      actions={
        <>
          {cancelLabel ? (
            <Button variant="secondary" disabled={pending} onPress={handleCancel}>
              {cancelLabel}
            </Button>
          ) : null}
          {confirmHoldDurationMs ? (
            <PressAndHoldButton
              variant={confirmTone}
              disabled={pending || confirmDisabled}
              holdDurationMs={confirmHoldDurationMs}
              onHoldComplete={onConfirm}
              progressAccessibilityLabel={`${confirmLabel} hold progress`}
            >
              {pending && confirmPendingLabel ? confirmPendingLabel : confirmLabel}
            </PressAndHoldButton>
          ) : (
            <Button variant={confirmTone} disabled={pending || confirmDisabled} onPress={onConfirm}>
              {pending && confirmPendingLabel ? confirmPendingLabel : confirmLabel}
            </Button>
          )}
        </>
      }
    >
      {children}
      {error ? <Alert severity="error" message={error} /> : null}
    </Dialog>
  );
}
