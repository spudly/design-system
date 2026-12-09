import type {
  AdminUsersPageCopy,
  AdminUsersPendingToggle,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * Voice defaults and toast-template helpers for
 * AdminUsersPage (#1136), split out of AdminUsersPage.tsx
 * so each module stays under the repo's max-lines cap.
 * Toast templates carry `{user}` (the user's display name,
 * or email when unnamed) and `{role}` tokens the page
 * substitutes.
 */
export const adminUsersPageCopyDefaults: AdminUsersPageCopy = {
  title: "Users",
  description: "Grant or remove the Admin and QA roles on user accounts.",
  searchLabel: "Search users",
  searchPlaceholder: "Search by email or name",
  emptyTitle: "No users yet.",
  emptyBody: "When someone creates an account, I list them here so you can manage their roles.",
  noResultsTitle: "No users match your search.",
  noResultsBody: "Try a different email or name.",
  loadFailedTitle: "Couldn't load the user list.",
  loadFailedBody: "The users didn't load. Please try again.",
  retryLabel: "Try again",
  adminRoleLabel: "Admin",
  qaRoleLabel: "QA",
  ownAdminToggleHint: "You can't remove your own Admin role.",
  previousPageLabel: "Previous",
  nextPageLabel: "Next",
  pageStatus: "Page {current} of {total}",
  adminAddedToast: "Admin role added to {user}.",
  adminRemovedToast: "Admin role removed from {user}.",
  qaAddedToast: "QA role added to {user}.",
  qaRemovedToast: "QA role removed from {user}.",
  adminAddFailedToast: "Couldn't add the Admin role to {user}. Please try again.",
  adminRemoveFailedToast: "Couldn't remove the Admin role from {user}. Please try again.",
  qaAddFailedToast: "Couldn't add the QA role to {user}. Please try again.",
  qaRemoveFailedToast: "Couldn't remove the QA role from {user}. Please try again.",
};

/** A finished toggle's toast state: the toggle plus its outcome. */
export type AdminUsersToastState = AdminUsersPendingToggle & { outcome: "success" | "failure" };

function userLabel(user: AdminUsersUser): string {
  return user.displayName ?? user.email;
}

function fillTemplate(template: string, user: AdminUsersUser, roleLabel: string): string {
  return template.replaceAll("{user}", userLabel(user)).replaceAll("{role}", roleLabel);
}

function successTemplate(copy: AdminUsersPageCopy, toggle: AdminUsersPendingToggle): string {
  if (toggle.role === "admin") return toggle.next ? copy.adminAddedToast : copy.adminRemovedToast;
  return toggle.next ? copy.qaAddedToast : copy.qaRemovedToast;
}

function failureTemplate(copy: AdminUsersPageCopy, toggle: AdminUsersPendingToggle): string {
  if (toggle.role === "admin") {
    return toggle.next ? copy.adminAddFailedToast : copy.adminRemoveFailedToast;
  }
  return toggle.next ? copy.qaAddFailedToast : copy.qaRemoveFailedToast;
}

/** The toast title for a finished toggle, naming the change and the user it touched. */
export function adminUsersToastTitle(
  copy: AdminUsersPageCopy,
  toast: AdminUsersToastState,
  toastUser: AdminUsersUser,
): string {
  return fillTemplate(
    toast.outcome === "success" ? successTemplate(copy, toast) : failureTemplate(copy, toast),
    toastUser,
    toast.role === "admin" ? copy.adminRoleLabel : copy.qaRoleLabel,
  );
}
