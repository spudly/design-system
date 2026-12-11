import { useCallback, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import {
  adminUsersDeleteToastTitle,
  type AdminUsersToastState,
} from "./AdminUsersCopy.js";
import type {
  AdminUsersOperationResult,
  AdminUsersPageCopy,
  AdminUsersPendingDelete,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * The delete-account flow for AdminUsersPage (#1177), split out of AdminUsersPage.tsx
 * so each module stays under the max-lines cap: the hook owns the confirmation
 * candidate, the in-flight deletion, and the outcome toast; the confirmation
 * component renders the Dialog. The deletion itself is the host's `onDeleteUser`
 * callback — no API calls, no policy here. The outcome toast carries a snapshot
 * of the user, not just an id: after a successful deletion the host re-supplies
 * `users` without that account, so the name can no longer be looked up.
 */

type AdminUsersDeleteToast = { user: AdminUsersUser; outcome: "success" | "failure" };

type AdminUsersDeleteSeeds = {
  initialDeleteCandidateId?: string | null;
  initialPendingDelete?: AdminUsersPendingDelete | null;
  initialSucceededDelete?: AdminUsersPendingDelete | null;
  initialFailedDelete?: AdminUsersPendingDelete | null;
};

function seedDeleteToast(
  users: AdminUsersUser[],
  seeds: AdminUsersDeleteSeeds,
): AdminUsersDeleteToast | null {
  const seed = seeds.initialFailedDelete ?? seeds.initialSucceededDelete;
  const seedUser = seed ? users.find((user) => user.id === seed.userId) : undefined;
  return seed && seedUser
    ? { user: seedUser, outcome: seeds.initialFailedDelete ? "failure" : "success" }
    : null;
}

async function runDelete(
  user: AdminUsersUser,
  onDeleteUser: (userId: string) => AdminUsersOperationResult,
  setters: DeleteState,
) {
  setters.setPendingDelete({ userId: user.id });
  setters.setDeleteToast(null);
  try {
    const result = await onDeleteUser(user.id);
    setters.setDeleteToast({ user, outcome: result === false ? "failure" : "success" });
  } catch {
    setters.setDeleteToast({ user, outcome: "failure" });
  } finally {
    setters.setPendingDelete(null);
    setters.setDeleteCandidateId(null);
  }
}

type ConfirmArgs = {
  candidate: AdminUsersUser | undefined;
  onDeleteUser?: (userId: string) => AdminUsersOperationResult;
  setToggleToast: Dispatch<SetStateAction<AdminUsersToastState | null>>;
  setters: DeleteState;
};

function confirmDelete({ candidate, onDeleteUser, setToggleToast, setters }: ConfirmArgs) {
  if (!candidate || !onDeleteUser) return;
  setToggleToast(null);
  void runDelete(candidate, onDeleteUser, setters);
}

type AdminUsersDeleteArgs = AdminUsersDeleteSeeds & {
  users: AdminUsersUser[];
  copy: AdminUsersPageCopy;
  onDeleteUser?: (userId: string) => AdminUsersOperationResult;
  /** The page's toggle-toast setter: a deletion starting clears it (with null), so the two outcome toasts never mask each other. */
  setToggleToast: Dispatch<SetStateAction<AdminUsersToastState | null>>;
};

export type AdminUsersDeleteController = {
  /** The user the confirmation dialog names, or undefined while no confirmation is open. */
  deleteCandidate: AdminUsersUser | undefined;
  /** Whether a deletion for this user is currently in flight. */
  isDeletePending: (user: AdminUsersUser) => boolean;
  /** Opens the delete confirmation for this user. */
  openDeleteConfirmation: (user: AdminUsersUser) => void;
  /** Closes the delete confirmation without deleting. */
  closeDeleteConfirmation: () => void;
  /** Confirms the candidate's deletion through the host callback. */
  confirmDelete: () => void;
  /** The finished deletion's toast title, or null while there is no outcome to show. */
  deleteToastTitle: string | null;
  /** Clears the finished deletion's toast (the page's auto-dismiss timer calls this). */
  clearDeleteToast: () => void;
};

type DeleteState = {
  deleteCandidateId: string | null;
  pendingDelete: AdminUsersPendingDelete | null;
  deleteToast: AdminUsersDeleteToast | null;
  setPendingDelete: Dispatch<SetStateAction<AdminUsersPendingDelete | null>>;
  setDeleteToast: Dispatch<SetStateAction<AdminUsersDeleteToast | null>>;
  setDeleteCandidateId: Dispatch<SetStateAction<string | null>>;
};

function useDeleteState(users: AdminUsersUser[], seeds: AdminUsersDeleteSeeds): DeleteState {
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(
    seeds.initialDeleteCandidateId ?? null,
  );
  const [pendingDelete, setPendingDelete] = useState<AdminUsersPendingDelete | null>(
    seeds.initialPendingDelete ?? null,
  );
  const [deleteToast, setDeleteToast] = useState<AdminUsersDeleteToast | null>(() =>
    seedDeleteToast(users, seeds),
  );
  return {
    deleteCandidateId,
    pendingDelete,
    deleteToast,
    setPendingDelete,
    setDeleteToast,
    setDeleteCandidateId,
  };
}

type BuildControllerArgs = {
  state: DeleteState; users: AdminUsersUser[]; copy: AdminUsersPageCopy;
  onDeleteUser?: (userId: string) => AdminUsersOperationResult;
  setToggleToast: Dispatch<SetStateAction<AdminUsersToastState | null>>; clearDeleteToast: () => void;
};

function buildDeleteController(args: BuildControllerArgs): AdminUsersDeleteController {
  const { state, users, copy, onDeleteUser, setToggleToast, clearDeleteToast } = args;
  const { deleteCandidateId, pendingDelete, deleteToast } = state;
  const deleteCandidate = deleteCandidateId
    ? users.find((user) => user.id === deleteCandidateId)
    : undefined;
  return {
    deleteCandidate,
    isDeletePending: (user) => pendingDelete?.userId === user.id,
    openDeleteConfirmation: (user) => {
      state.setDeleteCandidateId(user.id);
    },
    closeDeleteConfirmation: () => {
      state.setDeleteCandidateId(null);
    },
    confirmDelete: () => {
      confirmDelete({
        candidate: deleteCandidate,
        ...(onDeleteUser ? { onDeleteUser } : {}),
        setToggleToast,
        setters: state,
      });
    },
    deleteToastTitle: deleteToast
      ? adminUsersDeleteToastTitle(copy, deleteToast.outcome, deleteToast.user)
      : null,
    clearDeleteToast,
  };
}

export function useAdminUsersDelete(args: AdminUsersDeleteArgs): AdminUsersDeleteController {
  const state = useDeleteState(args.users, args);
  const { setDeleteToast } = state;
  const clearDeleteToast = useCallback(() => {
    setDeleteToast(null);
  }, [setDeleteToast]);
  return buildDeleteController({
    state,
    users: args.users,
    copy: args.copy,
    ...(args.onDeleteUser ? { onDeleteUser: args.onDeleteUser } : {}),
    setToggleToast: args.setToggleToast,
    clearDeleteToast,
  });
}


