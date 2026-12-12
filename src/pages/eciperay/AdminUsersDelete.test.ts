/**
 * Tests for useAdminUsersDelete (#1032 tranche 9): the
 * AdminUsersPage delete-account hook, driven through a probe
 * component rendered with react-dom/server (the
 * useCatalogPagination pattern) — the returned controller is
 * captured and its actions invoked directly.
 *
 * Observable under SSR: the candidate resolved from the
 * seeded id, the seeded in-flight match, the seeded outcome
 * toast title (built from the user snapshot in `users`, with
 * a failed seed winning over a succeeded one, and no toast
 * when the seeded user is gone), and confirmDelete's wiring —
 * it clears the toggle toast and reports the candidate
 * through the host callback, and does nothing with no
 * candidate or no callback.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type DeleteUser = { id: string; email: string; displayName: string | null; isAdmin: boolean; isQa: boolean };
type PendingDelete = { userId: string };
type DeleteController = {
  deleteCandidate: DeleteUser | undefined;
  isDeletePending: (user: DeleteUser) => boolean;
  confirmDelete: () => void;
  deleteToastTitle: string | null;
  clearDeleteToast: () => void;
};
type DeleteArgs = {
  users: DeleteUser[];
  copy: Record<string, string>;
  onDeleteUser?: (userId: string) => unknown;
  setToggleToast: (value: null) => void;
  initialDeleteCandidateId?: string | null;
  initialPendingDelete?: PendingDelete | null;
  initialSucceededDelete?: PendingDelete | null;
  initialFailedDelete?: PendingDelete | null;
};

const deleteModule = (await import("../../../dist/pages/eciperay/AdminUsersDelete.js")) as {
  useAdminUsersDelete: (args: DeleteArgs) => DeleteController;
};
const copyModule = (await import("../../../dist/pages/eciperay/AdminUsersCopy.js")) as {
  adminUsersPageCopyDefaults: Record<string, string>;
};
const { useAdminUsersDelete } = deleteModule;
const copy = copyModule.adminUsersPageCopyDefaults;

const users: DeleteUser[] = [
  { id: "user-1", email: "stephen@example.com", displayName: "Stephen Sorensen", isAdmin: true, isQa: true },
  { id: "user-2", email: "melody@example.com", displayName: "Melody Sorensen", isAdmin: false, isQa: true },
  { id: "user-3", email: "baker@example.com", displayName: null, isAdmin: false, isQa: false },
];
const melody = users[1] as DeleteUser;
const baker = users[2] as DeleteUser;

type ProbeRuntime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
};
let probePromise: Promise<ProbeRuntime> | undefined;
function loadProbe(): Promise<ProbeRuntime> {
  probePromise ??= (async () => {
    const reactModule = await import("react");
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: ProbeRuntime["renderToString"];
    };
    return { React: reactModule.default, renderToString };
  })();
  return probePromise;
}

async function capture(extra: Partial<DeleteArgs>): Promise<DeleteController> {
  const { React, renderToString } = await loadProbe();
  let captured: DeleteController | undefined;
  function Probe(): null {
    captured = useAdminUsersDelete({
      users,
      copy,
      setToggleToast: () => undefined,
      ...extra,
    });
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("useAdminUsersDelete is exported from the built module", () => {
  assert.equal(typeof useAdminUsersDelete, "function");
});

void test("the seeded candidate id resolves to that user; an unknown id opens nothing", async () => {
  const open = await capture({ initialDeleteCandidateId: "user-2" });
  assert.equal(open.deleteCandidate, melody, "the candidate is the seeded user object");
  const unknown = await capture({ initialDeleteCandidateId: "user-99" });
  assert.equal(unknown.deleteCandidate, undefined);
  const closed = await capture({});
  assert.equal(closed.deleteCandidate, undefined, "no seed, no confirmation open");
});

void test("a seeded pending deletion matches only its own user", async () => {
  const controller = await capture({ initialPendingDelete: { userId: "user-2" } });
  assert.equal(controller.isDeletePending(melody), true);
  assert.equal(controller.isDeletePending(baker), false);
});

void test("seeded outcomes title the toast from the user snapshot; failure wins; a vanished user seeds none", async () => {
  const succeeded = await capture({ initialSucceededDelete: { userId: "user-2" } });
  assert.equal(succeeded.deleteToastTitle, "Account deleted for Melody Sorensen.");
  const failed = await capture({
    initialSucceededDelete: { userId: "user-2" },
    initialFailedDelete: { userId: "user-3" },
  });
  assert.equal(
    failed.deleteToastTitle,
    "Couldn't delete the account for baker@example.com. Please try again.",
    "the failed seed takes precedence and falls back to the email for an unnamed user",
  );
  const vanished = await capture({ initialSucceededDelete: { userId: "user-99" } });
  assert.equal(vanished.deleteToastTitle, null, "no snapshot in users, no toast");
  const none = await capture({});
  assert.equal(none.deleteToastTitle, null);
});

void test("confirmDelete clears the toggle toast and reports the candidate through the host callback", async () => {
  const deleted: string[] = [];
  const toggleClears: unknown[] = [];
  const controller = await capture({
    initialDeleteCandidateId: "user-2",
    onDeleteUser: (userId) => {
      deleted.push(userId);
    },
    setToggleToast: (value) => {
      toggleClears.push(value);
    },
  });
  controller.confirmDelete();
  assert.deepEqual(deleted, ["user-2"], "the candidate's id is reported for deletion");
  assert.deepEqual(toggleClears, [null], "starting a deletion clears the toggle toast");
});

void test("confirmDelete is inert with no candidate, or with a candidate but no host callback", async () => {
  const deleted: string[] = [];
  const noCandidate = await capture({
    onDeleteUser: (userId) => {
      deleted.push(userId);
    },
  });
  noCandidate.confirmDelete();
  const noCallback = await capture({ initialDeleteCandidateId: "user-2" });
  noCallback.confirmDelete();
  assert.deepEqual(deleted, [], "neither inert confirm reports a deletion");
});
