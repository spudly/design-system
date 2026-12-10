import { useState } from "react";

import { BigFooterShell } from "../../widgets/content/BigFooter.js";
import { ConfirmActionView } from "../../views/eciperay/ConfirmActionView.js";
import { AdminSectionNav } from "../shared/AdminSectionNav.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { SearchField } from "../../widgets/form/SearchField.js";
import { Text } from "../../widgets/data/Text.js";
import { Toast } from "../../widgets/feedback/Toast.js";

import {
  adminUsersDeleteToastTitle,
  adminUsersFillUserTemplate,
  adminUsersPageCopyDefaults,
  adminUsersToastTitle,
  type AdminUsersToastState,
} from "./AdminUsersCopy.js";
import { AdminUsersList } from "./AdminUsersList.js";
import type {
  AdminUsersPageCopy,
  AdminUsersPageProps,
  AdminUsersPendingDelete,
  AdminUsersPendingToggle,
  AdminUsersRole,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

export { adminUsersPageCopyDefaults } from "./AdminUsersCopy.js";
export type {
  AdminUsersOperationResult,
  AdminUsersPageCopy,
  AdminUsersPageProps,
  AdminUsersPendingDelete,
  AdminUsersPendingToggle,
  AdminUsersRole,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * AdminUsersPage (#1136, companion to eciperay #978): the
 * admin user-management page — a searchable, paginated list
 * of user accounts with per-user Admin and QA (internal
 * test) role toggles. The roles are the host's database
 * flags (`users.is_admin`, eciperay #621; `users.is_internal_test`,
 * eciperay #969 — flagged accounts' recipes are forced
 * private); today they change only by direct database
 * update. This page owns the rendering, following the
 * AdminDataQualityPage / TagsPage pattern; the host supplies
 * the users as data and persists toggle changes through the
 * callback — the page holds no persistence logic of its own.
 *
 * Feedback pattern (#1118): while a toggle's change is in
 * flight, exactly that toggle disables and shows a spinner
 * beside it; other rows and the row's other toggle are
 * unaffected. The toggles are CONTROLLED by the host's data:
 * the page never flips a toggle locally. On success a toast
 * names the change (e.g. "Admin role added to <user>"); on
 * failure a toast reports the failure and the row's state is
 * unchanged, because the toggle still reflects the last
 * confirmed host data. There are no page-level alerts for
 * row actions.
 *
 * Self-lockout reflection: the host marks the signed-in
 * admin's own row with `isCurrentUser`; that row's Admin
 * toggle renders disabled with the reason (`ownAdminToggleHint`)
 * under it — an admin cannot remove their own admin role
 * (the host enforces the rule server-side; the page renders
 * the disabled state). The own row's QA toggle stays live.
 *
 * Delete account (#1177): when the host supplies
 * `onDeleteUser`, each row renders a delete-account action
 * (a user whose `canDelete` is false renders none — who may
 * be deleted is the host/server's call, never the page's).
 * The action never deletes directly: it opens a
 * ConfirmActionView naming the account (display name, or
 * email when unnamed), and only the dialog's confirm reports
 * the deletion through `onDeleteUser`. While a deletion is
 * in flight the row's action disables with a spinner and
 * the dialog's confirm shows its pending label with
 * dismissal locked (ConfirmActionView's pattern); success
 * and failure render as toasts naming the account, like the
 * toggle outcomes. The page makes no API calls.
 *
 * Search and pagination are the page's own view state over
 * the host-supplied list: search matches email and display
 * name (case-insensitive), resets to the first page, and a
 * query matching nothing renders the no-results empty state,
 * distinct from the empty-list state. While `loading`, the
 * list renders exactly 3 skeleton rows; `loadFailed` renders
 * the load-failed empty state (with a retry action when the
 * host supplies `onRetry`), consistent with the other admin
 * pages' loading and empty treatments.
 *
 * Copy: every string is overridable through the `copy` prop
 * (a partial `AdminUsersPageCopy`); absent fields fall back
 * to the page's voice defaults in AdminUsersCopy.ts. Toast
 * templates carry `{user}` (the user's display name, or
 * email when unnamed) and `{role}` tokens the page
 * substitutes.
 *
 * Admin section navigation (#1018): when the host supplies
 * `adminNav`, the page renders the shared AdminSectionNav
 * under its title, like the other admin pages.
 *
 * The page's contract types, copy defaults, row, and list
 * sections live in AdminUsersTypes.ts, AdminUsersCopy.ts,
 * AdminUsersRow.tsx, and AdminUsersList.tsx so each module
 * stays under the repo's max-lines cap.
 */

const DEFAULT_PAGE_SIZE = 10;

export function AdminUsersPage({
  users,
  loading = false,
  loadFailed = false,
  onRetry,
  onToggleRole,
  onDeleteUser,
  pageSize = DEFAULT_PAGE_SIZE,
  copy: copyOverrides,
  initialSearchQuery = "",
  initialPendingToggle = null,
  initialSucceededToggle = null,
  initialFailedToggle = null,
  initialDeleteCandidateId = null,
  initialPendingDelete = null,
  initialSucceededDelete = null,
  initialFailedDelete = null,
  footer,
  adminNav,
}: AdminUsersPageProps) {
  const copy: AdminUsersPageCopy = { ...adminUsersPageCopyDefaults, ...copyOverrides };
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [pageIndex, setPageIndex] = useState(0);
  const [pendingToggle, setPendingToggle] = useState<AdminUsersPendingToggle | null>(
    initialPendingToggle,
  );
  const [toast, setToast] = useState<AdminUsersToastState | null>(
    initialFailedToggle
      ? { ...initialFailedToggle, outcome: "failure" }
      : initialSucceededToggle
        ? { ...initialSucceededToggle, outcome: "success" }
        : null,
  );
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(
    initialDeleteCandidateId,
  );
  const [pendingDelete, setPendingDelete] = useState<AdminUsersPendingDelete | null>(
    initialPendingDelete,
  );
  // The deletion toast carries a snapshot of the user, not
  // just an id: after a successful deletion the host
  // re-supplies `users` without that account (#1177).
  const [deleteToast, setDeleteToast] = useState<{
    user: AdminUsersUser;
    outcome: "success" | "failure";
  } | null>(() => {
    const seed = initialFailedDelete ?? initialSucceededDelete;
    const seedUser = seed ? users.find((user) => user.id === seed.userId) : undefined;
    return seed && seedUser
      ? { user: seedUser, outcome: initialFailedDelete ? "failure" : "success" }
      : null;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredUsers =
    normalizedQuery === ""
      ? users
      : users.filter(
          (user) =>
            user.email.toLowerCase().includes(normalizedQuery) ||
            (user.displayName?.toLowerCase().includes(normalizedQuery) ?? false),
        );
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPage = Math.min(pageIndex, pageCount - 1);
  const pageUsers = filteredUsers.slice(currentPage * pageSize, currentPage * pageSize + pageSize);

  const isTogglePending = (user: AdminUsersUser, role: AdminUsersRole) =>
    pendingToggle?.userId === user.id && pendingToggle.role === role;

  const handleToggle = async (user: AdminUsersUser, role: AdminUsersRole, next: boolean) => {
    const toggle: AdminUsersPendingToggle = { userId: user.id, role, next };
    setPendingToggle(toggle);
    setToast(null);
    setDeleteToast(null);
    try {
      const result = await onToggleRole(user.id, role, next);
      setToast({ ...toggle, outcome: result === false ? "failure" : "success" });
    } catch {
      setToast({ ...toggle, outcome: "failure" });
    } finally {
      setPendingToggle(null);
    }
  };

  const isDeletePending = (user: AdminUsersUser) => pendingDelete?.userId === user.id;

  const deleteCandidate = deleteCandidateId
    ? users.find((user) => user.id === deleteCandidateId)
    : undefined;

  const handleDelete = async (user: AdminUsersUser) => {
    if (!onDeleteUser) return;
    const deletion: AdminUsersPendingDelete = { userId: user.id };
    setPendingDelete(deletion);
    setToast(null);
    setDeleteToast(null);
    try {
      const result = await onDeleteUser(user.id);
      setDeleteToast({ user, outcome: result === false ? "failure" : "success" });
    } catch {
      setDeleteToast({ user, outcome: "failure" });
    } finally {
      setPendingDelete(null);
      setDeleteCandidateId(null);
    }
  };

  const toastUser = toast ? users.find((user) => user.id === toast.userId) : undefined;
  const toggleToastTitle = toast && toastUser ? adminUsersToastTitle(copy, toast, toastUser) : null;
  const toastTitle = deleteToast
    ? adminUsersDeleteToastTitle(copy, deleteToast.outcome, deleteToast.user)
    : toggleToastTitle;

  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          <Text variant="title">{copy.title}</Text>
          {adminNav ? <AdminSectionNav nav={adminNav} /> : null}
          <Text variant="body">{copy.description}</Text>
          <SearchField
            label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              setPageIndex(0);
            }}
          />
          <AdminUsersList
            copy={copy}
            users={users}
            filteredUsers={filteredUsers}
            pageUsers={pageUsers}
            loading={loading}
            loadFailed={loadFailed}
            {...(onRetry ? { onRetry } : {})}
            currentPage={currentPage}
            pageCount={pageCount}
            onPageChange={setPageIndex}
            isTogglePending={isTogglePending}
            onToggle={(user, role, next) => {
              void handleToggle(user, role, next);
            }}
            isDeletePending={isDeletePending}
            {...(onDeleteUser
              ? {
                  onDeleteRequest: (user: AdminUsersUser) => {
                    setDeleteCandidateId(user.id);
                  },
                }
              : {})}
          />
        </Col>
        {deleteCandidate && onDeleteUser ? (
          <ConfirmActionView
            open
            onOpenChange={(open) => {
              if (!open) setDeleteCandidateId(null);
            }}
            title={adminUsersFillUserTemplate(copy.deleteConfirmTitle, deleteCandidate)}
            description={adminUsersFillUserTemplate(copy.deleteConfirmBody, deleteCandidate)}
            confirmLabel={copy.deleteConfirmLabel}
            confirmPendingLabel={copy.deletePendingLabel}
            pending={isDeletePending(deleteCandidate)}
            cancelLabel={copy.deleteCancelLabel}
            onConfirm={() => {
              void handleDelete(deleteCandidate);
            }}
          />
        ) : null}
        {toastTitle ? <Toast title={toastTitle} anchored /> : null}
      </ScreenContainer>
    </BigFooterShell>
  );
}
