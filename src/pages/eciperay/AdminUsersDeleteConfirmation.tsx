import { ConfirmActionView } from "../../views/eciperay/ConfirmActionView.js";

import { adminUsersFillUserTemplate } from "./AdminUsersCopy.js";
import type { AdminUsersDeleteController } from "./AdminUsersDelete.js";
import type { AdminUsersPageCopy } from "./AdminUsersTypes.js";

type AdminUsersDeleteConfirmationProps = {
  /** All user-facing text for the confirmation, supplied by the host as one copy object. */
  copy: AdminUsersPageCopy;
  /** The delete flow's controller: the candidate it names, its pending state, and its confirm/close actions. */
  deletion: AdminUsersDeleteController;
};

/** The delete confirmation dialog, naming the candidate account; renders nothing while no confirmation is open (#1177). */
export function AdminUsersDeleteConfirmation({
  copy,
  deletion,
}: AdminUsersDeleteConfirmationProps) {
  const candidate = deletion.deleteCandidate;
  if (!candidate) return null;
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
    />
  );
}
