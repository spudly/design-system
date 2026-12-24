import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

void describe("adminUsersPageContract", () => {
  // The page is split across per-section modules (max-lines);
  // the contract assertions run over their combined source.
  const page = [
    readCode("src/pages/eciperay/AdminUsersPage.tsx"),
    readCode("src/pages/eciperay/AdminUsersTypes.ts"),
    readCode("src/pages/eciperay/AdminUsersCopy.ts"),
    readCode("src/pages/eciperay/AdminUsersRow.tsx"),
    readCode("src/pages/eciperay/AdminUsersList.tsx"),
    readCode("src/pages/eciperay/AdminUsersDelete.tsx"),
    readCode("src/pages/eciperay/AdminUsersDeleteConfirmation.tsx"),
    readCode("src/pages/eciperay/AdminUsersToggle.ts"),
  ].join("\n");
  const stories = readCode("src/pages/eciperay/AdminUsersPage.stories.tsx");
  const barrel = readCode("package.json");

  void test("the user contract carries the host's fields (#1136)", () => {
    assert.match(page, /id: string;/);
    assert.match(page, /email: string;/);
    assert.match(page, /displayName: string \| null;/);
    assert.match(page, /isAdmin: boolean;/);
    assert.match(page, /isQa: boolean;/);
    assert.match(page, /isCurrentUser\?: boolean;/);
    assert.ok(barrel.includes('"./pages/eciperay/AdminUsersPage"'), "the page ships on its per-component subpath");
  });

  void test("the host supplies the admin nav as one data object (#1018)", () => {
    assert.match(page, /adminNav\?: AdminSectionNavData;/);
    assert.match(page, /\{adminNav \? <AdminSectionNav nav=\{adminNav\} \/> : null\}/);
    assert.match(stories, /adminNav=\{adminUsersNavFixture\}/);
  });

  void test("role badges render for the roles a user holds", () => {
    assert.match(
      page,
      /user\.isAdmin \? <Badge tone="info">\{copy\.adminRoleLabel\}<\/Badge> : null/,
    );
    assert.match(page, /user\.isQa \? <Badge tone="accent">\{copy\.qaRoleLabel\}<\/Badge> : null/);
    assert.match(stories, /export const WithUsers/);
  });

  void test("search filters by email and display name and resets pagination", () => {
    assert.match(page, /user\.email\.toLowerCase\(\)\.includes\(normalizedQuery\)/);
    assert.match(page, /user\.displayName\?\.toLowerCase\(\)\.includes\(normalizedQuery\)/);
    assert.match(page, /setSearchQuery\(text\);/);
    assert.match(page, /setPageIndex\(0\);/);
    assert.match(page, /title=\{copy\.noResultsTitle\}/);
    assert.match(stories, /export const SearchFiltered/);
    assert.match(stories, /export const SearchNoResults/);
  });

  void test("the list paginates over the host-supplied users", () => {
    assert.match(page, /pageSize = DEFAULT_PAGE_SIZE/);
    assert.match(page, /filteredUsers\.slice\(currentPage \* pageSize/);
    assert.match(page, /accessibilityLabel="Previous page of users"/);
    assert.match(page, /accessibilityLabel="Next page of users"/);
  });

  void test("toggles are controlled and report through the callback (no local flip)", () => {
    assert.match(page, /export type AdminUsersOperationResult = unknown;/);
    assert.match(
      page,
      /onToggleRole: \(userId: string, role: AdminUsersRole, next: boolean\) => AdminUsersOperationResult;/,
    );
    assert.match(page, /checked=\{isAdminRole \? user\.isAdmin : user\.isQa\}/);
    assert.match(page, /await onToggleRole\(user\.id, role, next\)/);
    assert.match(page, /outcome: result === false \? "failure" : "success"/);
  });

  void test("an in-flight toggle disables with a spinner; other rows unaffected (#1118)", () => {
    assert.match(page, /pendingToggle/);
    assert.match(page, /disabled=\{pending \|\| ownAdminLocked\}/);
    assert.match(page, /pending \? <Spinner size="small" label="Saving" \/> : null/);
    assert.match(stories, /export const ToggleInFlight/);
    assert.match(
      stories,
      /initialPendingToggle=\{\{ userId: "user-2", role: "admin", next: true \}\}/,
    );
  });

  void test("success and failure render toasts naming the change, never a page-level alert (#1118)", () => {
    assert.match(page, /<Toast title=\{toastTitle\} anchored \/>/);
    assert.match(page, /adminAddedToast: "Admin role added to \{user\}\."/);
    assert.match(
      page,
      /adminAddFailedToast: "Couldn't add the Admin role to \{user\}\. Please try again\."/,
    );
    assert.doesNotMatch(page, /<Alert/);
    assert.match(stories, /export const ToggleSucceeded/);
    assert.match(
      stories,
      /initialSucceededToggle=\{\{ userId: "user-2", role: "admin", next: true \}\}/,
    );
    assert.match(stories, /export const ToggleFailed/);
    assert.match(
      stories,
      /initialFailedToggle=\{\{ userId: "user-2", role: "admin", next: true \}\}/,
    );
  });

  void test("the own-account Admin toggle is disabled with its reason; the QA toggle is not", () => {
    assert.match(page, /const ownAdminLocked = isAdminRole && user\.isCurrentUser === true;/);
    assert.match(page, /ownAdminToggleHint: "You can't remove your own Admin role\."/);
    assert.match(
      page,
      /ownAdminLocked \? <Text variant="hint">\{copy\.ownAdminToggleHint\}<\/Text> : null/,
    );
    assert.match(stories, /export const OwnAdminToggleDisabled/);
  });

  void test("each row renders a delete-account action unless the host omits it for that user (#1177)", () => {
    assert.match(page, /canDelete\?: boolean;/);
    assert.match(page, /onDeleteRequest && user\.canDelete !== false \? \(/);
    assert.match(
      page,
      /accessibilityLabel=\{adminUsersFillUserTemplate\(copy\.deleteActionLabel, user\)\}/,
    );
    assert.match(page, /deleteActionLabel: "Delete account for \{user\}"/);
    assert.match(page, /\{copy\.deleteLabel\}/);
    assert.match(stories, /export const WithUsers/);
  });

  void test("the delete action only opens a confirmation naming the account; confirming reports through the callback (#1177)", () => {
    assert.match(page, /onDeleteUser\?: \(userId: string\) => AdminUsersOperationResult;/);
    assert.match(page, /<ConfirmActionView/);
    assert.match(
      page,
      /title=\{adminUsersFillUserTemplate\(copy\.deleteConfirmTitle, candidate\)\}/,
    );
    assert.match(page, /deleteConfirmTitle: "Delete \{user\}'s account\?"/);
    assert.match(
      page,
      /deleteConfirmBody: "This permanently deletes \{user\}'s account and can't be undone\."/,
    );
    assert.match(page, /await onDeleteUser\(user\.id\)/);
    assert.match(page, /setDeleteCandidateId\(user\.id\)/);
    assert.match(stories, /export const DeleteConfirmationOpen/);
    assert.match(stories, /initialDeleteCandidateId: "user-2"/);
  });

  void test("an in-flight deletion disables the row action with a spinner and locks the confirmation pending (#1177)", () => {
    assert.match(page, /export type AdminUsersPendingDelete = \{/);
    assert.match(page, /initialPendingDelete\?: AdminUsersPendingDelete \| null;/);
    assert.match(page, /disabled=\{deletePending\}/);
    assert.match(page, /deletePending \? <Spinner size="small" label="Deleting" \/> : null/);
    assert.match(page, /pending=\{deletion\.isDeletePending\(candidate\)\}/);
    assert.match(page, /confirmPendingLabel=\{copy\.deletePendingLabel\}/);
    assert.match(page, /deletePendingLabel: "Deleting…"/);
    assert.match(stories, /export const DeleteInFlight/);
    assert.match(stories, /initialPendingDelete: \{ userId: "user-2" \}/);
  });

  void test("delete success and failure render toasts naming the account, never a page-level alert (#1177)", () => {
    assert.match(page, /deletedToast: "Account deleted for \{user\}\."/);
    assert.match(
      page,
      /deleteFailedToast: "Couldn't delete the account for \{user\}\. Please try again\."/,
    );
    assert.match(page, /outcome: result === false \? "failure" : "success"/);
  });

  void test("the delete confirmation requires typing the account's email exactly (trim + case-insensitive) before its confirm enables (#1177 speedbump)", () => {
    assert.match(page, /deleteEmailLabel: "Type \{email\} to confirm"/);
    assert.match(page, /adminUsersFillEmailTemplate\(copy\.deleteEmailLabel, candidate\)/);
    assert.match(page, /placeholder=\{candidate\.email\}/);
    assert.match(
      page,
      /typedEmail\.trim\(\)\.toLowerCase\(\) === candidate\.email\.trim\(\)\.toLowerCase\(\)/,
    );
    assert.match(page, /confirmDisabled=\{!emailMatches\}/);
    assert.match(page, /initialDeleteConfirmEmail\?: string \| null;/);
    assert.match(stories, /export const DeleteConfirmationEmailMatched/);
    assert.match(stories, /initialDeleteConfirmEmail: "melody@example\.com"/);
  });

  void test("the delete confirm is a press-and-hold button, never an ordinary press (#1177 speedbump)", () => {
    assert.match(page, /confirmHoldDurationMs=\{PRESS_AND_HOLD_DEFAULT_DURATION_MS\}/);
    assert.match(
      page,
      /deleteHoldHint: "Press and hold the Delete account button until the progress completes\."/,
    );
    assert.match(page, /<Text variant="hint">\{copy\.deleteHoldHint\}<\/Text>/);
  });

  void test("copy is overridable via props with voice defaults", () => {
    assert.match(page, /copy\?: Partial<AdminUsersPageCopy>;/);
    assert.match(page, /\{ \.\.\.adminUsersPageCopyDefaults, \.\.\.copyOverrides \}/);
    assert.match(page, /searchPlaceholder: "Search by email or name"/);
  });

  void test("outcome toasts auto-dismiss after the provider's 4s duration (#1185)", () => {
    assert.match(page, /const TOAST_AUTO_DISMISS_MS = 4000;/);
    assert.match(page, /useEffect\(\(\) => \{\n {4}if \(!toastTitle\) return;/);
    assert.match(page, /setTimeout\(\(\) => \{\n {6}setToggleToast\(null\);\n {6}clearDeleteToast\(\);\n {4}\}, TOAST_AUTO_DISMISS_MS\);/);
    assert.match(page, /clearDeleteToast: \(\) => void;/);
    assert.match(page, /const clearDeleteToast = useCallback/);
  });

  void test("loading and load-failed states follow the other admin pages", () => {
    assert.match(page, /LOADING_ROW_KEYS/);
    assert.match(page, /<LoadingScope active>/);
    assert.match(page, /loadFailed\?: boolean;/);
    assert.match(page, /title=\{copy\.loadFailedTitle\}/);
    assert.match(stories, /export const Loading/);
    assert.match(stories, /export const LoadFailed/);
    assert.match(stories, /export const Empty/);
  });
});
