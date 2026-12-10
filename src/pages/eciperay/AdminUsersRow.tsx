import { Badge } from "../../widgets/data/Badge.js";
import { Button } from "../../widgets/actions/Button.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";
import { Spinner } from "../../widgets/feedback/Spinner.js";
import { Switch } from "../../widgets/form/Switch.js";
import { Text } from "../../widgets/data/Text.js";

import { adminUsersFillUserTemplate } from "./AdminUsersCopy.js";
import type {
  AdminUsersPageCopy,
  AdminUsersRole,
  AdminUsersUser,
} from "./AdminUsersTypes.js";

/**
 * One user row of AdminUsersPage (#1136) and its role
 * toggles, split out of AdminUsersPage.tsx so each module
 * stays under the repo's max-lines cap.
 *
 * Feedback pattern (#1118): while a toggle's change is in
 * flight, exactly that toggle disables and shows a spinner
 * beside it; other rows and the row's other toggle are
 * unaffected. The toggles are CONTROLLED by the host's
 * data: the row never flips a toggle locally.
 */

export type AdminUsersRowToggleHandler = (
  user: AdminUsersUser,
  role: AdminUsersRole,
  next: boolean,
) => void;

/** Called when a row's delete-account action is pressed, with the row's user; the page opens the delete confirmation for that user (#1177). */
export type AdminUsersRowDeleteHandler = (user: AdminUsersUser) => void;

type AdminUsersRoleToggleProps = {
  user: AdminUsersUser;
  role: AdminUsersRole;
  copy: AdminUsersPageCopy;
  pending: boolean;
  onToggle: AdminUsersRowToggleHandler;
};

function AdminUsersRoleToggle({
  user,
  role,
  copy,
  pending,
  onToggle,
}: AdminUsersRoleToggleProps) {
  const isAdminRole = role === "admin";
  const ownAdminLocked = isAdminRole && user.isCurrentUser === true;
  return (
    <Col gap="xs">
      <Row gap="s" middle>
        <Switch
          label={isAdminRole ? copy.adminRoleLabel : copy.qaRoleLabel}
          checked={isAdminRole ? user.isAdmin : user.isQa}
          disabled={pending || ownAdminLocked}
          onCheckedChange={(next) => {
            onToggle(user, role, next);
          }}
        />
        {pending ? <Spinner size="small" label="Saving" /> : null}
      </Row>
      {ownAdminLocked ? <Text variant="hint">{copy.ownAdminToggleHint}</Text> : null}
    </Col>
  );
}

type AdminUsersRowProps = {
  /** The user this row renders: the identity shown in the
   * row and the current admin/QA flags its toggles reflect,
   * including the current-user marker that locks the row's
   * own admin toggle. */
  user: AdminUsersUser;
  /** All user-facing text for the row and its role toggles,
   * supplied by the host as one copy object. */
  copy: AdminUsersPageCopy;
  /** Asks the host whether a role toggle for this user and
   * role is currently saving; the toggle renders pending
   * and disabled while it returns true. */
  isTogglePending: (user: AdminUsersUser, role: AdminUsersRole) => boolean;
  /** Called when one of the row's role toggles changes,
   * with the user, role, and next value; the host runs the
   * role mutation. */
  onToggle: AdminUsersRowToggleHandler;
  /** Asks the host whether a deletion for this user is
   * currently in flight; the row's delete action renders
   * pending and disabled while it returns true (#1177). */
  isDeletePending: (user: AdminUsersUser) => boolean;
  /** Called when the row's delete-account action is
   * pressed, with the row's user; the page opens the delete
   * confirmation. Absent, no delete action renders — and a
   * user whose `canDelete` is false never renders one. */
  onDeleteRequest?: AdminUsersRowDeleteHandler;
};

export function AdminUsersRow({
  user,
  copy,
  isTogglePending,
  onToggle,
  isDeletePending,
  onDeleteRequest,
}: AdminUsersRowProps) {
  const deletePending = isDeletePending(user);
  return (
    <Card variant="compact">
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
          <AdminUsersRoleToggle
            user={user}
            role="admin"
            copy={copy}
            pending={isTogglePending(user, "admin")}
            onToggle={onToggle}
          />
          <AdminUsersRoleToggle
            user={user}
            role="qa"
            copy={copy}
            pending={isTogglePending(user, "qa")}
            onToggle={onToggle}
          />
        </Row>
        {onDeleteRequest && user.canDelete !== false ? (
          <Row gap="s" middle>
            <Button
              ghost
              size="sm"
              variant="danger"
              accessibilityLabel={adminUsersFillUserTemplate(copy.deleteActionLabel, user)}
              disabled={deletePending}
              onPress={() => {
                onDeleteRequest(user);
              }}
            >
              {copy.deleteLabel}
            </Button>
            {deletePending ? <Spinner size="small" label="Deleting" /> : null}
          </Row>
        ) : null}
      </Col>
    </Card>
  );
}
