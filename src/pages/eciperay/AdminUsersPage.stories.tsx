import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { adminUsersNavFixture } from "../shared/fixtures/adminUsersNavFixture.js";

import { AdminUsersPage, type AdminUsersUser } from "./AdminUsersPage.js";

const meta: Meta<typeof AdminUsersPage> = {
  title: "Pages/Eciperay/AdminUsersPage",
  component: AdminUsersPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminUsersPage>;

const sampleUsers: AdminUsersUser[] = [
  {
    id: "user-1",
    email: "stephen@example.com",
    displayName: "Stephen Sorensen",
    isAdmin: true,
    isQa: true,
    isCurrentUser: true,
  },
  {
    id: "user-2",
    email: "melody@example.com",
    displayName: "Melody Sorensen",
    isAdmin: false,
    isQa: true,
  },
  {
    id: "user-3",
    email: "baker@example.com",
    displayName: null,
    isAdmin: false,
    isQa: false,
  },
  {
    id: "user-4",
    email: "qa-friend@example.com",
    displayName: "Quinn Tester",
    isAdmin: true,
    isQa: false,
  },
];

const noopHandlers = {
  onToggleRole: () => {
    /* noop */
  },
};

/**
 * The populated list: role badges render for the roles each
 * user holds (Admin + QA on the first row, QA only on the
 * second, none on the third, Admin only on the fourth), and
 * the first row is the signed-in admin's own account.
 */
export const WithUsers: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      {...noopHandlers}
    />
  ),
};

/** A search that matches one user by name — the list filters to that row. */
export const SearchFiltered: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      initialSearchQuery="melody"
      {...noopHandlers}
    />
  ),
};

/** A search matching nobody renders the no-results empty state, distinct from the empty-list state. */
export const SearchNoResults: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      initialSearchQuery="nobody-matches-this"
      {...noopHandlers}
    />
  ),
};

/** An Admin toggle in flight on the second row: that toggle is disabled with a spinner beside it; every other toggle is unaffected (#1118). */
export const ToggleInFlight: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      initialPendingToggle={{ userId: "user-2", role: "admin", next: true }}
      {...noopHandlers}
    />
  ),
};

/** A toggle that succeeded: the toast naming the change renders from the first frame ("Admin role added to Melody Sorensen."). */
export const ToggleSucceeded: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      initialSucceededToggle={{ userId: "user-2", role: "admin", next: true }}
      {...noopHandlers}
    />
  ),
};

/** A toggle that failed: the failure toast renders and the row is unchanged — the second row's Admin toggle still shows its last confirmed (off) state, with no page-level alert. */
export const ToggleFailed: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={sampleUsers}
      initialFailedToggle={{ userId: "user-2", role: "admin", next: true }}
      onToggleRole={() => false}
    />
  ),
};

/** The signed-in admin's own row: its Admin toggle is disabled with the "You can't remove your own Admin role." reason; its QA toggle stays live. */
export const OwnAdminToggleDisabled: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[sampleUsers[0] as AdminUsersUser]}
      {...noopHandlers}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[]}
      loading
      {...noopHandlers}
    />
  ),
};

export const LoadFailed: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[]}
      loadFailed
      onRetry={() => {
        /* noop */
      }}
      {...noopHandlers}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[]}
      {...noopHandlers}
    />
  ),
};
