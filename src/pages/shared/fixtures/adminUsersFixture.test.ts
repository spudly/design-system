/** Per-module test for adminUsersFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type SampleUser = {
  id: string;
  email: string;
  displayName: string | null;
  isAdmin: boolean;
  isQa: boolean;
  isCurrentUser?: boolean;
  canDelete?: boolean;
};
const fixture = (await import("../../../../dist/pages/shared/fixtures/adminUsersFixture.js")) as {
  adminUsersSampleUsers: SampleUser[];
  adminUsersNoopHandlers: { onToggleRole: () => void; onDeleteUser: () => void };
};

void test("adminUsersFixture carries four sample users with unique ids and emails", () => {
  const users = fixture.adminUsersSampleUsers;
  assert.equal(users.length, 4);
  assert.deepEqual(
    users.map((u) => u.email),
    ["stephen@example.com", "melody@example.com", "baker@example.com", "qa-friend@example.com"],
  );
  assert.equal(new Set(users.map((u) => u.id)).size, 4);
});

void test("adminUsersFixture pins the current-user delete guard and the null display name case", () => {
  const [current, , noName] = fixture.adminUsersSampleUsers;
  assert.equal(current.isCurrentUser, true);
  assert.equal(current?.canDelete, false, "the signed-in admin's own account carries no delete action (#1177)");
  assert.equal(noName?.displayName, null, "user-3 is the no-display-name case");
  assert.equal(fixture.adminUsersSampleUsers.filter((u) => u.isAdmin).length, 2);
});

void test("adminUsersFixture noop handlers are callable and return nothing", () => {
  assert.doesNotThrow(() => {
    fixture.adminUsersNoopHandlers.onToggleRole();
  });
  assert.doesNotThrow(() => {
    fixture.adminUsersNoopHandlers.onDeleteUser();
  });
});
