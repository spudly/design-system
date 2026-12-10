import type { AdminUsersUser } from "../../eciperay/AdminUsersTypes.js";

/** Sample users for the AdminUsersPage stories (#1136). */
export const adminUsersSampleUsers: AdminUsersUser[] = [
  {
    id: "user-1",
    email: "stephen@example.com",
    displayName: "Stephen Sorensen",
    isAdmin: true,
    isQa: true,
    isCurrentUser: true,
    // The signed-in admin's own account: the host omits its
    // delete action, since the server would refuse (#1177).
    canDelete: false,
  },
  {
    id: "user-2",
    email: "melody@example.com",
    displayName: "Melody Sorensen",
    isAdmin: false,
    isQa: true,
  },
  {
    id: "user-3",
    email: "baker@example.com",
    displayName: null,
    isAdmin: false,
    isQa: false,
  },
  {
    id: "user-4",
    email: "qa-friend@example.com",
    displayName: "Quinn Tester",
    isAdmin: true,
    isQa: false,
  },
];

export const adminUsersNoopHandlers = {
  onToggleRole: () => {
    /* noop */
  },
  onDeleteUser: () => {
    /* noop */
  },
};
