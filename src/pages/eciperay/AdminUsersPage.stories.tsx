import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import {
  adminUsersNoopHandlers,
  adminUsersSampleUsers,
} from "../shared/fixtures/adminUsersFixture.js";
import { adminUsersNavFixture } from "../shared/fixtures/adminUsersNavFixture.js";

import {
  AdminUsersPage,
  type AdminUsersPageProps,
  type AdminUsersUser,
} from "./AdminUsersPage.js";

const meta: Meta<typeof AdminUsersPage> = {
  title: "Pages/Eciperay/AdminUsersPage",
  component: AdminUsersPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminUsersPage>;

/**
 * The populated list: role badges render for the roles each
 * user holds (Admin + QA on the first row, QA only on the
 * second, none on the third, Admin only on the fourth), and
 * the first row is the signed-in admin's own account. Every
 * row but the own account's renders its delete-account
 * action (#1177); the own row's `canDelete` is false.
 */
export const WithUsers: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      {...adminUsersNoopHandlers}
    />
  ),
};

/** A search that matches one user by name — the list filters to that row. */
export const SearchFiltered: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      initialSearchQuery="melody"
      {...adminUsersNoopHandlers}
    />
  ),
};

/** A search matching nobody renders the no-results empty state, distinct from the empty-list state. */
export const SearchNoResults: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      initialSearchQuery="nobody-matches-this"
      {...adminUsersNoopHandlers}
    />
  ),
};

/** An Admin toggle in flight on the second row: that toggle is disabled with a spinner beside it; every other toggle is unaffected (#1118). */
export const ToggleInFlight: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      initialPendingToggle={{ userId: "user-2", role: "admin", next: true }}
      {...adminUsersNoopHandlers}
    />
  ),
};

/** A toggle that succeeded: the toast naming the change renders from the first frame ("Admin role added to Melody Sorensen."). */
export const ToggleSucceeded: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      initialSucceededToggle={{ userId: "user-2", role: "admin", next: true }}
      {...adminUsersNoopHandlers}
    />
  ),
};

/** A toggle that failed: the failure toast renders and the row is unchanged — the second row's Admin toggle still shows its last confirmed (off) state, with no page-level alert. */
export const ToggleFailed: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      initialFailedToggle={{ userId: "user-2", role: "admin", next: true }}
      onToggleRole={() => false}
    />
  ),
};

/** Renders the page over the sample users with the given seed props — the delete-state stories below (#1177). */
function renderDeleteStory(extra: Partial<AdminUsersPageProps>) {
  return (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={adminUsersSampleUsers}
      {...adminUsersNoopHandlers}
      {...extra}
    />
  );
}

/** The delete confirmation open for the second row: the dialog names the account ("Delete Melody Sorensen's account?"), the type-to-confirm field is empty, and the press-and-hold Delete account confirm stays disabled until the admin types the account's email exactly (#1177 speedbumps). */
export const DeleteConfirmationOpen: Story = {
  render: () => renderDeleteStory({ initialDeleteCandidateId: "user-2" }),
};

/** The delete confirmation with the account's email typed into the type-to-confirm field: the match (exact, after trim + case folding) enables the press-and-hold Delete account confirm — holding it for ~1.8s is what deletes, an ordinary press never does (#1177 speedbumps). */
export const DeleteConfirmationEmailMatched: Story = {
  render: () =>
    renderDeleteStory({
      initialDeleteCandidateId: "user-2",
      initialDeleteConfirmEmail: "melody@example.com",
    }),
};

/** A deletion in flight for the second row: the confirmation's confirm shows "Deleting…" and is disabled, dismissal is locked, and the row's delete action is disabled with a spinner beside it (#1177). */
export const DeleteInFlight: Story = {
  render: () =>
    renderDeleteStory({
      initialDeleteCandidateId: "user-2",
      initialPendingDelete: { userId: "user-2" },
    }),
};

/** The deletion outcome toasts (success "Account deleted for Melody Sorensen." / failure, row unchanged) render from the first frame when seeded via renderDeleteStory's `initialSucceededDelete` / `initialFailedDelete` props. */

/** The signed-in admin's own row: its Admin toggle is disabled with the "You can't remove your own Admin role." reason; its QA toggle stays live. */
export const OwnAdminToggleDisabled: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[adminUsersSampleUsers[0] as AdminUsersUser]}
      {...adminUsersNoopHandlers}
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
      {...adminUsersNoopHandlers}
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
      {...adminUsersNoopHandlers}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <AdminUsersPage
      footer={eciperayFooterFixture}
      adminNav={adminUsersNavFixture}
      users={[]}
      {...adminUsersNoopHandlers}
    />
  ),
};
