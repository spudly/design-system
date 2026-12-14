import type { Meta, StoryObj } from "@storybook/react";

import { adminUsersSampleUsers } from "../shared/fixtures/adminUsersFixture.js";

import { adminUsersPageCopyDefaults } from "./AdminUsersCopy.js";
import { AdminUsersRow } from "./AdminUsersRow.js";
import type { AdminUsersUser } from "./AdminUsersTypes.js";

const meta: Meta<typeof AdminUsersRow> = {
  title: "Pages/Eciperay/AdminUsersRow",
  component: AdminUsersRow,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminUsersRow>;

const noop = () => {
  /* noop */
};

type RowExtra = {
  isTogglePending?: (user: AdminUsersUser, role: "admin" | "qa") => boolean;
  isDeletePending?: (user: AdminUsersUser) => boolean;
};

function rowStory(user: AdminUsersUser, extra: RowExtra = {}): Story {
  return {
    render: () => (
      <AdminUsersRow
        user={user}
        copy={adminUsersPageCopyDefaults}
        isTogglePending={() => false}
        onToggle={noop}
        isDeletePending={() => false}
        onDeleteRequest={noop}
        {...extra}
      />
    ),
  };
}

const melody = adminUsersSampleUsers[1] as AdminUsersUser;
const ownAccount = adminUsersSampleUsers[0] as AdminUsersUser;
const unnamed = adminUsersSampleUsers[2] as AdminUsersUser;

export const Default: Story = rowStory(melody);

/** The signed-in admin's own row: its Admin toggle is disabled with the self-lockout hint, and no delete action renders. */
export const OwnAccount: Story = rowStory(ownAccount);

/** An account with no display name: the email alone is the identity line and no role badges render. */
export const UnnamedNoRoles: Story = rowStory(unnamed);

export const TogglePending: Story = rowStory(melody, {
  isTogglePending: (_user, role) => role === "admin",
});

export const DeletePending: Story = rowStory(melody, {
  isDeletePending: () => true,
});
