import { useState } from "react";

import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { AdminSectionNav, type AdminSectionNavData } from "../shared/AdminSectionNav.js";
import { Badge } from "../../widgets/data/Badge.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../../widgets/layout/Row.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { SearchField } from "../../widgets/form/SearchField.js";
import { Spinner } from "../../widgets/feedback/Spinner.js";
import { Switch } from "../../widgets/form/Switch.js";
import { Text } from "../../widgets/data/Text.js";
import { Toast } from "../../widgets/feedback/Toast.js";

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
 * to the page's voice defaults below. Toast templates carry
 * `{user}` (the user's display name, or email when unnamed)
 * and `{role}` tokens the page substitutes.
 *
 * Admin section navigation (#1018): when the host supplies
 * `adminNav`, the page renders the shared AdminSectionNav
 * under its title, like the other admin pages.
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

/** Every overridable string on the page; see the header note. */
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

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

const DEFAULT_PAGE_SIZE = 10;

type AdminUsersToastState = AdminUsersPendingToggle & { outcome: "success" | "failure" };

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

export function AdminUsersPage({
  users,
  loading = false,
  loadFailed = false,
  onRetry,
  onToggleRole,
  pageSize = DEFAULT_PAGE_SIZE,
  copy: copyOverrides,
  initialSearchQuery = "",
  initialPendingToggle = null,
  initialSucceededToggle = null,
  initialFailedToggle = null,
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
    try {
      const result = await onToggleRole(user.id, role, next);
      setToast({ ...toggle, outcome: result === false ? "failure" : "success" });
    } catch {
      setToast({ ...toggle, outcome: "failure" });
    } finally {
      setPendingToggle(null);
    }
  };

  const renderRoleToggle = (user: AdminUsersUser, role: AdminUsersRole) => {
    const isAdminRole = role === "admin";
    const pending = isTogglePending(user, role);
    const ownAdminLocked = isAdminRole && user.isCurrentUser === true;
    return (
      <Col key={role} gap="xs">
        <Row gap="s" middle>
          <Switch
            label={isAdminRole ? copy.adminRoleLabel : copy.qaRoleLabel}
            checked={isAdminRole ? user.isAdmin : user.isQa}
            disabled={pending || ownAdminLocked}
            onCheckedChange={(next) => {
              void handleToggle(user, role, next);
            }}
          />
          {pending ? <Spinner size="small" label="Saving" /> : null}
        </Row>
        {ownAdminLocked ? <Text variant="hint">{copy.ownAdminToggleHint}</Text> : null}
      </Col>
    );
  };

  const renderRow = (user: AdminUsersUser) => (
    <Card key={user.id} variant="compact">
      <Col gap="m">
        <Col gap="xs">
          <Text variant="strong">{user.displayName ?? user.email}</Text>
          {user.displayName ? <Text variant="hint">{user.email}</Text> : null}
          {user.isAdmin || user.isQa ? (
            <Row gap="s" wrap>
              {user.isAdmin ? <Badge tone="info">{copy.adminRoleLabel}</Badge> : null}
              {user.isQa ? <Badge tone="accent">{copy.qaRoleLabel}</Badge> : null}
            </Row>
          ) : null}
        </Col>
        <Row gap="l" wrap>
          {renderRoleToggle(user, "admin")}
          {renderRoleToggle(user, "qa")}
        </Row>
      </Col>
    </Card>
  );

  const renderList = () => {
    if (loading) {
      return (
        <LoadingScope active>
          <Col gap="s">
            {LOADING_ROW_KEYS.map((key) => (
              <Card key={key} variant="compact">
                <Col gap="s">
                  <BoxSkeleton width={220} height={20} />
                  <BoxSkeleton width={160} height={16} />
                  <BoxSkeleton width={120} height={16} />
                </Col>
              </Card>
            ))}
          </Col>
        </LoadingScope>
      );
    }
    if (loadFailed) {
      return (
        <EmptyState
          title={copy.loadFailedTitle}
          body={copy.loadFailedBody}
          {...(onRetry ? { actionLabel: copy.retryLabel, onAction: onRetry } : {})}
        />
      );
    }
    if (users.length === 0) {
      return <EmptyState title={copy.emptyTitle} body={copy.emptyBody} />;
    }
    if (filteredUsers.length === 0) {
      return <EmptyState title={copy.noResultsTitle} body={copy.noResultsBody} announce />;
    }
    return (
      <Col gap="s">
        {pageUsers.map((user) => renderRow(user))}
        {pageCount > 1 ? (
          <Row gap="m" middle>
            <Button
              variant="secondary"
              disabled={currentPage === 0}
              accessibilityLabel="Previous page of users"
              onPress={() => {
                setPageIndex(currentPage - 1);
              }}
            >
              {copy.previousPageLabel}
            </Button>
            <Text variant="hint">
              {copy.pageStatus
                .replace("{current}", String(currentPage + 1))
                .replace("{total}", String(pageCount))}
            </Text>
            <Button
              variant="secondary"
              disabled={currentPage >= pageCount - 1}
              accessibilityLabel="Next page of users"
              onPress={() => {
                setPageIndex(currentPage + 1);
              }}
            >
              {copy.nextPageLabel}
            </Button>
          </Row>
        ) : null}
      </Col>
    );
  };

  const toastUser = toast ? users.find((user) => user.id === toast.userId) : undefined;
  const toastTitle =
    toast && toastUser
      ? fillTemplate(
          toast.outcome === "success" ? successTemplate(copy, toast) : failureTemplate(copy, toast),
          toastUser,
          toast.role === "admin" ? copy.adminRoleLabel : copy.qaRoleLabel,
        )
      : null;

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
          {renderList()}
        </Col>
        {toastTitle ? <Toast title={toastTitle} anchored /> : null}
      </ScreenContainer>
    </BigFooterShell>
  );
}
