import type { BigFooterData } from "../../widgets/content/BigFooter.js";
import type { AdminSectionNavData } from "../shared/AdminSectionNav.js";

/**
 * Contract types for AdminUsersPage (#1136), split out of
 * AdminUsersPage.tsx so each module stays under the repo's
 * max-lines cap. See AdminUsersPage.tsx for the page's
 * behavior notes.
 */

/**
 * What a toggle handler may return (the #374 pattern, as on
 * AdminDataQualityPage): `false` reports failure, as does a
 * rejection; every other result is success.
 */
export type AdminUsersOperationResult = unknown;

/** The two roles a row's toggles manage. */
export type AdminUsersRole = "admin" | "qa";

export type AdminUsersUser = {
  /** The host's stable user id; toggle callbacks report it. */
  id: string;
  email: string;
  /** The user's display name; null when the account has none. */
  displayName: string | null;
  /** Whether the account currently holds the Admin role. */
  isAdmin: boolean;
  /** Whether the account currently holds the QA (internal test) role. */
  isQa: boolean;
  /**
   * True on the signed-in admin's own row: its Admin toggle
   * renders disabled (self-lockout reflection). Omit on
   * every other row.
   */
  isCurrentUser?: boolean;
};

/** A toggle change, in flight or finished, for one row + role. */
export type AdminUsersPendingToggle = {
  userId: string;
  role: AdminUsersRole;
  /** The state the toggle is being changed TO. */
  next: boolean;
};

/** Every overridable string on the page; see the header note in AdminUsersPage.tsx. */
export type AdminUsersPageCopy = {
  title: string;
  description: string;
  searchLabel: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyBody: string;
  noResultsTitle: string;
  noResultsBody: string;
  loadFailedTitle: string;
  loadFailedBody: string;
  retryLabel: string;
  adminRoleLabel: string;
  qaRoleLabel: string;
  ownAdminToggleHint: string;
  previousPageLabel: string;
  nextPageLabel: string;
  /** Pagination status template; `{current}` and `{total}` are substituted. */
  pageStatus: string;
  adminAddedToast: string;
  adminRemovedToast: string;
  qaAddedToast: string;
  qaRemovedToast: string;
  adminAddFailedToast: string;
  adminRemoveFailedToast: string;
  qaAddFailedToast: string;
  qaRemoveFailedToast: string;
};

export type AdminUsersPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /** The admin section navigation data (#1018); see AdminSectionNav. Absent, no admin nav renders. */
  adminNav?: AdminSectionNavData;
  /** The users to list, supplied by the host; search and pagination run over this list. */
  users: AdminUsersUser[];
  /** Whether the host is still loading the users; while true, the page renders its loading state. */
  loading?: boolean;
  /** Whether loading the users failed; renders the load-failed state instead of the list. */
  loadFailed?: boolean;
  /** Retries the failed load; when supplied, the load-failed state renders a retry action. */
  onRetry?: () => void;
  /**
   * Reports a toggle change to the host, which persists it
   * and re-supplies `users` with the confirmed state.
   * Returning `false` (or rejecting) reports failure: the
   * failure toast renders and the toggle keeps its last
   * confirmed state.
   */
  onToggleRole: (userId: string, role: AdminUsersRole, next: boolean) => AdminUsersOperationResult;
  /** Rows per page; defaults to 10. */
  pageSize?: number;
  /** Copy overrides; absent fields use the page's voice defaults. */
  copy?: Partial<AdminUsersPageCopy>;
  /** Seeds the search field (for static captures); hosts normally leave this unset. */
  initialSearchQuery?: string;
  /** Seeds a toggle in flight (for static captures); hosts normally leave this unset. */
  initialPendingToggle?: AdminUsersPendingToggle | null;
  /** Seeds a succeeded toggle's toast (for static captures); hosts normally leave this unset. */
  initialSucceededToggle?: AdminUsersPendingToggle | null;
  /** Seeds a failed toggle's toast (for static captures); hosts normally leave this unset. */
  initialFailedToggle?: AdminUsersPendingToggle | null;
};
