import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../../widgets/layout/Row.js";
import { Text } from "../../widgets/data/Text.js";

import {
  AdminUsersRow,
  type AdminUsersRowDeleteHandler,
  type AdminUsersRowToggleHandler,
} from "./AdminUsersRow.js";
import type {
  AdminUsersPageCopy,
  AdminUsersRole,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * The list section of AdminUsersPage (#1136) — loading,
 * load-failed, empty, no-results, and paginated row states
 * — split out of AdminUsersPage.tsx so each module stays
 * under the repo's max-lines cap. While `loading`, the list
 * renders exactly 3 skeleton rows; `loadFailed` renders the
 * load-failed empty state (with a retry action when the
 * host supplies `onRetry`), consistent with the other admin
 * pages' loading and empty treatments.
 */

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

function AdminUsersLoading() {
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

type AdminUsersPaginationProps = {
  copy: AdminUsersPageCopy;
  currentPage: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
};

function AdminUsersPagination({
  copy,
  currentPage,
  pageCount,
  onPageChange,
}: AdminUsersPaginationProps) {
  return (
    <Row gap="m" middle>
      <Button
        accessibilityLabel="Previous page of users"
        variant="secondary"
        disabled={currentPage === 0}
        onPress={() => {
          onPageChange(currentPage - 1);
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
        accessibilityLabel="Next page of users"
        variant="secondary"
        disabled={currentPage >= pageCount - 1}
        onPress={() => {
          onPageChange(currentPage + 1);
        }}
      >
        {copy.nextPageLabel}
      </Button>
    </Row>
  );
}

export type AdminUsersListProps = {
  /** All user-facing text for the list section, supplied by
   * the host as one copy object; the section renders no
   * hard-coded strings of its own. */
  copy: AdminUsersPageCopy;
  /** The full user list the host loaded, before any search
   * filtering: when it is empty the section renders its empty
   * state, distinct from a filter that matches nothing. */
  users: AdminUsersUser[];
  /** The users matching the host's current search/filter:
   * when this is empty while `users` is not, the section
   * renders its no-results state instead of rows. */
  filteredUsers: AdminUsersUser[];
  /** The slice of `filteredUsers` on the current page;
   * exactly these users render as rows. */
  pageUsers: AdminUsersUser[];
  /** Whether the host is still loading the list: while true,
   * the section renders skeleton rows instead of rows or
   * empty states. */
  loading: boolean;
  /** Whether the host's load failed: renders the load-failed
   * empty state (with a retry action when `onRetry` is
   * supplied) instead of the list. */
  loadFailed: boolean;
  /** Called when the user presses Retry in the load-failed
   * state; the host reloads the list and updates `loading` /
   * `loadFailed`. Absent, the failed state shows no retry. */
  onRetry?: () => void;
  /** Zero-based index of the page currently shown; drives
   * the pagination status text and the previous/next
   * controls' disabled states. */
  currentPage: number;
  /** Total number of pages in `filteredUsers` at the host's
   * page size; shown in the pagination status and bounds
   * the next-page control. */
  pageCount: number;
  /** Called with the zero-based page index when the user
   * presses Previous or Next; the host stores it and passes
   * back the new `currentPage` and `pageUsers`. */
  onPageChange: (pageIndex: number) => void;
  /** Asks the host whether a role toggle for the given user
   * and role is currently saving; that row's toggle renders
   * pending while it returns true. */
  isTogglePending: (user: AdminUsersUser, role: AdminUsersRole) => boolean;
  /** Called when a row's role toggle changes, with the user,
   * role, and next value; the host runs the role mutation. */
  onToggle: AdminUsersRowToggleHandler;
  /** Asks the host whether a deletion for the given user is
   * currently in flight; that row's delete action renders
   * pending while it returns true (#1177). */
  isDeletePending: (user: AdminUsersUser) => boolean;
  /** Called when a row's delete-account action is pressed,
   * with the row's user; the page opens the delete
   * confirmation. Absent, rows render no delete action. */
  onDeleteRequest?: AdminUsersRowDeleteHandler;
};

export function AdminUsersList({
  copy,
  users,
  filteredUsers,
  pageUsers,
  loading,
  loadFailed,
  onRetry,
  currentPage,
  pageCount,
  onPageChange,
  isTogglePending,
  onToggle,
  isDeletePending,
  onDeleteRequest,
}: AdminUsersListProps) {
  if (loading) return <AdminUsersLoading />;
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
      {pageUsers.map((user) => (
        <AdminUsersRow
          key={user.id}
          user={user}
          copy={copy}
          isTogglePending={isTogglePending}
          onToggle={onToggle}
          isDeletePending={isDeletePending}
          {...(onDeleteRequest ? { onDeleteRequest } : {})}
        />
      ))}
      {pageCount > 1 ? (
        <AdminUsersPagination
          copy={copy}
          currentPage={currentPage}
          pageCount={pageCount}
          onPageChange={onPageChange}
        />
      ) : null}
    </Col>
  );
}
