/**
 * Tests for AdminUsersCopy (#1032 tranche 9): the voice
 * defaults and toast-template helpers for AdminUsersPage —
 * pure logic, driven directly against the built module.
 * The pins: the defaults carry the page's established copy,
 * `{user}` fills with the display name (email when unnamed)
 * at every occurrence, `{email}` fills with the address, and
 * the toast title picks its template from the toggle's role,
 * direction, and outcome (and the deletion's outcome).
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

type CopyUser = {
  id: string;
  email: string;
  displayName: string | null;
  isAdmin: boolean;
  isQa: boolean;
};

const copyModule = (await import("../../../dist/pages/eciperay/AdminUsersCopy.js")) as {
  adminUsersPageCopyDefaults: Record<string, string>;
  adminUsersToastTitle: (
    copy: Record<string, string>,
    toast: { userId: string; role: "admin" | "qa"; next: boolean; outcome: "success" | "failure" },
    user: CopyUser,
  ) => string;
  adminUsersFillUserTemplate: (template: string, user: CopyUser) => string;
  adminUsersFillEmailTemplate: (template: string, user: CopyUser) => string;
  adminUsersDeleteToastTitle: (
    copy: Record<string, string>,
    outcome: "success" | "failure",
    user: CopyUser,
  ) => string;
};
const {
  adminUsersPageCopyDefaults: defaults,
  adminUsersToastTitle,
  adminUsersFillUserTemplate,
  adminUsersFillEmailTemplate,
  adminUsersDeleteToastTitle,
} = copyModule;

const named: CopyUser = {
  id: "user-2",
  email: "melody@example.com",
  displayName: "Melody Sorensen",
  isAdmin: false,
  isQa: true,
};
const unnamed: CopyUser = {
  id: "user-3",
  email: "baker@example.com",
  displayName: null,
  isAdmin: false,
  isQa: false,
};

void test("the copy helpers are exported from the built module", () => {
  assert.equal(typeof adminUsersToastTitle, "function");
  assert.equal(typeof adminUsersFillUserTemplate, "function");
  assert.equal(typeof adminUsersFillEmailTemplate, "function");
  assert.equal(typeof adminUsersDeleteToastTitle, "function");
  assert.equal(defaults.title, "Users", "the defaults carry the page title");
});

void test("the defaults carry the delete flow's templates and the pagination template", () => {
  assert.equal(defaults.deleteConfirmTitle, "Delete {user}'s account?");
  assert.equal(
    defaults.deleteConfirmBody,
    "This permanently deletes {user}'s account and can't be undone.",
  );
  assert.equal(defaults.deleteEmailLabel, "Type {email} to confirm");
  assert.equal(defaults.pageStatus, "Page {current} of {total}");
  assert.equal(defaults.ownAdminToggleHint, "You can't remove your own Admin role.");
});

void describe("adminUsersFillUserTemplate", () => {
  void test("fills {user} with the display name, at every occurrence", () => {
    assert.equal(
      adminUsersFillUserTemplate("Delete {user}'s account? Really delete {user}?", named),
      "Delete Melody Sorensen's account? Really delete Melody Sorensen?",
    );
  });

  void test("falls back to the email when the account has no display name", () => {
    assert.equal(
      adminUsersFillUserTemplate("Delete account for {user}", unnamed),
      "Delete account for baker@example.com",
    );
  });

  void test("leaves a template without tokens untouched", () => {
    assert.equal(adminUsersFillUserTemplate("Delete account", named), "Delete account");
  });
});

void describe("adminUsersFillEmailTemplate", () => {
  void test("fills {email} with the address and still fills {user}", () => {
    assert.equal(
      adminUsersFillEmailTemplate("Type {email} to confirm deleting {user}", named),
      "Type melody@example.com to confirm deleting Melody Sorensen",
    );
  });
});

void describe("adminUsersToastTitle", () => {
  const toastFor = (role: "admin" | "qa", next: boolean, outcome: "success" | "failure") => ({
    userId: named.id,
    role,
    next,
    outcome,
  });

  void test("success picks the added/removed template by role and direction", () => {
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("admin", true, "success"), named),
      "Admin role added to Melody Sorensen.",
    );
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("admin", false, "success"), named),
      "Admin role removed from Melody Sorensen.",
    );
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("qa", true, "success"), named),
      "QA role added to Melody Sorensen.",
    );
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("qa", false, "success"), named),
      "QA role removed from Melody Sorensen.",
    );
  });

  void test("failure picks the matching failure template and names the user", () => {
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("admin", true, "failure"), named),
      "Couldn't add the Admin role to Melody Sorensen. Please try again.",
    );
    assert.equal(
      adminUsersToastTitle(defaults, toastFor("qa", false, "failure"), unnamed),
      "Couldn't remove the QA role from baker@example.com. Please try again.",
    );
  });

  void test("host copy overrides win, and {role} fills with the role's label", () => {
    const custom = { ...defaults, adminAddedToast: "{role} granted to {user} ({role})" };
    assert.equal(
      adminUsersToastTitle(custom, toastFor("admin", true, "success"), named),
      "Admin granted to Melody Sorensen (Admin)",
    );
  });
});

void describe("adminUsersDeleteToastTitle", () => {
  void test("success and failure name the deleted account from the caller's snapshot", () => {
    assert.equal(
      adminUsersDeleteToastTitle(defaults, "success", named),
      "Account deleted for Melody Sorensen.",
    );
    assert.equal(
      adminUsersDeleteToastTitle(defaults, "failure", unnamed),
      "Couldn't delete the account for baker@example.com. Please try again.",
    );
  });
});
