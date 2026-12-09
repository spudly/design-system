import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../../widgets/layout/Row.js";
import { Text } from "../../widgets/data/Text.js";

import { AdminUsersRow, type AdminUsersRowToggleHandler } from "./AdminUsersRow.js";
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
  copy: AdminUsersPageCopy;
  users: AdminUsersUser[];
  filteredUsers: AdminUsersUser[];
  pageUsers: AdminUsersUser[];
  loading: boolean;
  loadFailed: boolean;
  onRetry?: () => void;
  currentPage: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
  isTogglePending: (user: AdminUsersUser, role: AdminUsersRole) => boolean;
  onToggle: AdminUsersRowToggleHandler;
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
