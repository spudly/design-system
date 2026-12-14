import type { Meta, StoryObj } from "@storybook/react";

import { adminUsersSampleUsers } from "../shared/fixtures/adminUsersFixture.js";

import { adminUsersPageCopyDefaults } from "./AdminUsersCopy.js";
import type { AdminUsersDeleteController } from "./AdminUsersDelete.js";
import { AdminUsersDeleteConfirmation } from "./AdminUsersDeleteConfirmation.js";

const meta: Meta<typeof AdminUsersDeleteConfirmation> = {
  title: "Pages/Eciperay/AdminUsersDeleteConfirmation",
  component: AdminUsersDeleteConfirmation,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminUsersDeleteConfirmation>;

const candidate = adminUsersSampleUsers[1];

function stubDeletion(
  overrides: Partial<AdminUsersDeleteController> = {},
): AdminUsersDeleteController {
  return {
    deleteCandidate: candidate,
    isDeletePending: () => false,
    openDeleteConfirmation: () => {
      /* noop */
    },
    closeDeleteConfirmation: () => {
      /* noop */
    },
    confirmDelete: () => {
      /* noop */
    },
    deleteToastTitle: null,
    clearDeleteToast: () => {
      /* noop */
    },
    ...overrides,
  };
}

export const Open: Story = {
  args: { copy: adminUsersPageCopyDefaults, deletion: stubDeletion() },
};

/** The type-to-confirm field pre-filled with the candidate's email: the press-and-hold confirm is enabled. */
export const EmailMatched: Story = {
  args: {
    copy: adminUsersPageCopyDefaults,
    deletion: stubDeletion(),
    initialEmail: "melody@example.com",
  },
};

/** A deletion in flight for the candidate: the confirm shows its pending label and dismissal is locked. */
export const Pending: Story = {
  args: {
    copy: adminUsersPageCopyDefaults,
    deletion: stubDeletion({ isDeletePending: () => true }),
    initialEmail: "melody@example.com",
  },
};

/** No candidate: the confirmation renders nothing at all. */
export const Closed: Story = {
  args: {
    copy: adminUsersPageCopyDefaults,
    deletion: stubDeletion({ deleteCandidate: undefined }),
  },
};
