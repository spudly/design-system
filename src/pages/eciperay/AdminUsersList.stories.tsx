import type { Meta, StoryObj } from "@storybook/react";

import { adminUsersSampleUsers } from "../shared/fixtures/adminUsersFixture.js";

import { adminUsersPageCopyDefaults } from "./AdminUsersCopy.js";
import { AdminUsersList, type AdminUsersListProps } from "./AdminUsersList.js";

const meta: Meta<typeof AdminUsersList> = {
  title: "Pages/Eciperay/AdminUsersList",
  component: AdminUsersList,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminUsersList>;

const baseProps: AdminUsersListProps = {
  copy: adminUsersPageCopyDefaults,
  users: adminUsersSampleUsers,
  filteredUsers: adminUsersSampleUsers,
  pageUsers: adminUsersSampleUsers,
  loading: false,
  loadFailed: false,
  currentPage: 0,
  pageCount: 1,
  onPageChange: () => {
    /* noop */
  },
  isTogglePending: () => false,
  onToggle: () => {
    /* noop */
  },
  isDeletePending: () => false,
  onDeleteRequest: () => {
    /* noop */
  },
};

export const Default: Story = {
  args: baseProps,
};

export const Loading: Story = {
  args: { ...baseProps, loading: true },
};

export const LoadFailed: Story = {
  args: {
    ...baseProps,
    loadFailed: true,
    onRetry: () => {
      /* noop */
    },
  },
};

export const Empty: Story = {
  args: { ...baseProps, users: [], filteredUsers: [], pageUsers: [] },
};

export const NoResults: Story = {
  args: { ...baseProps, filteredUsers: [], pageUsers: [] },
};

export const Paginated: Story = {
  args: { ...baseProps, pageCount: 2 },
};
