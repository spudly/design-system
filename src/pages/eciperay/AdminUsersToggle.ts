import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import type { AdminUsersToastState } from "./AdminUsersCopy.js";
import type {
  AdminUsersOperationResult,
  AdminUsersPendingToggle,
  AdminUsersRole,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * The role-toggle flow for AdminUsersPage (#1136), split out of
 * AdminUsersPage.tsx so each module stays under the max-lines
 * cap, following the AdminUsersDelete split: the hook owns the
 * in-flight toggle and the outcome toast. The toggle itself is
 * the host's `onToggleRole` callback — no API calls, no policy
 * here. The toast state is shared with the delete flow: a
 * deletion starting clears the toggle toast (and vice versa),
 * so the two outcome toasts never mask each other.
 */

type AdminUsersToggleSeeds = {
  initialPendingToggle?: AdminUsersPendingToggle | null;
  initialSucceededToggle?: AdminUsersPendingToggle | null;
  initialFailedToggle?: AdminUsersPendingToggle | null;
};

type AdminUsersToggleArgs = AdminUsersToggleSeeds & {
  onToggleRole: (userId: string, role: AdminUsersRole, next: boolean) => AdminUsersOperationResult;
};

type AdminUsersToggleController = {
  /** The toggle outcome toast state, or null while there is no outcome to show. */
  toast: AdminUsersToastState | null;
  /** The page's toast setter, shared with the delete flow so outcomes never mask each other. */
  setToast: Dispatch<SetStateAction<AdminUsersToastState | null>>;
  /** Whether this user's toggle for this role is currently in flight. */
  isTogglePending: (user: AdminUsersUser, role: AdminUsersRole) => boolean;
  /** Reports a toggle change through the host callback and records the outcome toast. */
  handleToggle: (user: AdminUsersUser, role: AdminUsersRole, next: boolean) => Promise<void>;
};

function seedToggleToast(seeds: AdminUsersToggleSeeds): AdminUsersToastState | null {
  if (seeds.initialFailedToggle) return { ...seeds.initialFailedToggle, outcome: "failure" };
  if (seeds.initialSucceededToggle) return { ...seeds.initialSucceededToggle, outcome: "success" };
  return null;
}

export function useAdminUsersToggle(args: AdminUsersToggleArgs): AdminUsersToggleController {
  const { onToggleRole } = args;
  const [pendingToggle, setPendingToggle] = useState<AdminUsersPendingToggle | null>(
    args.initialPendingToggle ?? null,
  );
  const [toast, setToast] = useState<AdminUsersToastState | null>(() => seedToggleToast(args));

  const handleToggle = async (user: AdminUsersUser, role: AdminUsersRole, next: boolean) => {
    const toggle: AdminUsersPendingToggle = { userId: user.id, role, next };
    setPendingToggle(toggle);
    setToast(null);
    try {
      const result = await onToggleRole(user.id, role, next);
      setToast({ ...toggle, outcome: result === false ? "failure" : "success" });
    } catch {
      setToast({ ...toggle, outcome: "failure" });
    } finally {
      setPendingToggle(null);
    }
  };

  return {
    toast,
    setToast,
    isTogglePending: (user, role) =>
      pendingToggle?.userId === user.id && pendingToggle.role === role,
    handleToggle,
  };
}
