import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../../widgets/actions/Button.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";
import { adminUsersSampleUsers } from "../shared/fixtures/adminUsersFixture.js";

import { adminUsersPageCopyDefaults, type AdminUsersToastState } from "./AdminUsersCopy.js";
import { useAdminUsersDelete } from "./AdminUsersDelete.js";
import { AdminUsersDeleteConfirmation } from "./AdminUsersDeleteConfirmation.js";

const meta: Meta = {
  title: "Pages/Eciperay/AdminUsersDelete",
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj;

/**
 * Harness for the delete-account hook (#1177): the hook itself
 * renders nothing, so the harness plays the page's part — it
 * holds the toggle-toast state the hook clears, opens the
 * confirmation for the sample user through the controller, and
 * renders the confirmation dialog plus the outcome toast title
 * the controller derives, exactly as AdminUsersPage composes
 * them.
 */
function DeleteHarness({
  initialDeleteCandidateId,
  initialEmail,
}: {
  initialDeleteCandidateId?: string;
  initialEmail?: string;
}) {
  const [, setToggleToast] = useState<AdminUsersToastState | null>(null);
  const deletion = useAdminUsersDelete({
    users: adminUsersSampleUsers,
    copy: adminUsersPageCopyDefaults,
    onDeleteUser: () => {
      /* noop */
    },
    setToggleToast,
    ...(initialDeleteCandidateId ? { initialDeleteCandidateId } : {}),
  });
  const candidate = adminUsersSampleUsers[1];
  return (
    <Col gap="m" maxWidth={430} p="l">
      <Text>{deletion.deleteToastTitle ?? "No deletion outcome yet"}</Text>
      {candidate ? (
        <Button
          accessibilityLabel={`Delete ${candidate.displayName ?? candidate.email}`}
          onPress={() => {
            deletion.openDeleteConfirmation(candidate);
          }}
        >
          Delete account
        </Button>
      ) : null}
      <AdminUsersDeleteConfirmation
        copy={adminUsersPageCopyDefaults}
        deletion={deletion}
        {...(initialEmail ? { initialEmail } : {})}
      />
    </Col>
  );
}

export const Closed: Story = {
  render: () => <DeleteHarness />,
};

/** The confirmation open for the second sample user, opened through the controller's seed. */
export const ConfirmationOpen: Story = {
  render: () => <DeleteHarness initialDeleteCandidateId="user-2" />,
};

/** The confirmation with the account's email already typed, so the press-and-hold confirm is enabled. */
export const ConfirmationEmailMatched: Story = {
  render: () => (
    <DeleteHarness initialDeleteCandidateId="user-2" initialEmail="melody@example.com" />
  ),
};
