import { useEffect, useState } from "react";

import { ConfirmActionView } from "../../views/eciperay/ConfirmActionView.js";
import { PRESS_AND_HOLD_DEFAULT_DURATION_MS } from "../../widgets/actions/pressAndHoldTracker.js";
import { Text } from "../../widgets/data/Text.js";
import { TextField } from "../../widgets/form/TextField.js";

import {
  adminUsersFillEmailTemplate,
  adminUsersFillUserTemplate,
} from "./AdminUsersCopy.js";
import type { AdminUsersDeleteController } from "./AdminUsersDelete.js";
import type { AdminUsersPageCopy } from "./AdminUsersTypes.js";

type AdminUsersDeleteConfirmationProps = {
  /** All user-facing text for the confirmation, supplied by the host as one copy object. */
  copy: AdminUsersPageCopy;
  /** The delete flow's controller: the candidate it names, its pending state, and its confirm/close actions. */
  deletion: AdminUsersDeleteController;
  /** Seeds the type-to-confirm field (for static captures); hosts normally leave this unset. */
  initialEmail?: string;
};

/**
 * The delete confirmation dialog, naming the candidate account;
 * renders nothing while no confirmation is open (#1177).
 *
 * Two speedbumps guard this destructive confirm (Stephen,
 * 2026-12-10): (1) the admin must type the target user's email
 * address into the field — the match is an exact match after
 * trimming surrounding whitespace and folding case
 * (case-insensitive trim), so a pasted or differently-cased
 * typing of the same address counts, but nothing else does;
 * the hold button stays disabled until it matches. (2) The
 * confirm itself is a press-and-hold button: an ordinary press
 * never deletes — only a completed hold calls the controller's
 * confirm, which reports through `onDeleteUser`.
 */
export function AdminUsersDeleteConfirmation({
  copy,
  deletion,
  initialEmail = "",
}: AdminUsersDeleteConfirmationProps) {
  const candidate = deletion.deleteCandidate;
  const [typedEmail, setTypedEmail] = useState(initialEmail);
  // A fresh candidate (or a reopened dialog) starts with a
  // fresh field: a previous account's typed email must never
  // pre-satisfy this account's gate.
  useEffect(() => {
    setTypedEmail(initialEmail);
  }, [candidate?.id, initialEmail]);
  if (!candidate) return null;
  const emailMatches =
    typedEmail.trim().toLowerCase() === candidate.email.trim().toLowerCase();
  return (
    <ConfirmActionView
      open
      onOpenChange={(open) => {
        if (!open) deletion.closeDeleteConfirmation();
      }}
      title={adminUsersFillUserTemplate(copy.deleteConfirmTitle, candidate)}
      description={adminUsersFillUserTemplate(copy.deleteConfirmBody, candidate)}
      confirmLabel={copy.deleteConfirmLabel}
      confirmPendingLabel={copy.deletePendingLabel}
      pending={deletion.isDeletePending(candidate)}
      cancelLabel={copy.deleteCancelLabel}
      onConfirm={deletion.confirmDelete}
      confirmDisabled={!emailMatches}
      confirmHoldDurationMs={PRESS_AND_HOLD_DEFAULT_DURATION_MS}
    >
      <TextField
        label={adminUsersFillEmailTemplate(copy.deleteEmailLabel, candidate)}
        placeholder={candidate.email}
        value={typedEmail}
        onChangeText={setTypedEmail}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Text variant="hint">{copy.deleteHoldHint}</Text>
    </ConfirmActionView>
  );
}
