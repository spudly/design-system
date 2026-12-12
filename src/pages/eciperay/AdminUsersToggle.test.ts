/**
 * Tests for useAdminUsersToggle (#1032 tranche 9): the
 * AdminUsersPage role-toggle hook, driven through a probe
 * component rendered with react-dom/server (the
 * useCatalogPagination pattern) — the returned controller is
 * captured and its handlers invoked directly.
 *
 * Observable under SSR: the seeded toast (a failed seed wins
 * over a succeeded one), the seeded in-flight toggle's
 * per-user/per-role pending match, and handleToggle's report
 * through the host callback. The post-handler state updates
 * land through React state on a mounted tree, which the
 * server renderer does not re-render — those transitions are
 * pinned at the page level by AdminUsersPage's stories.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type ToggleUser = { id: string; email: string; displayName: string | null; isAdmin: boolean; isQa: boolean };
type PendingToggle = { userId: string; role: "admin" | "qa"; next: boolean };
type ToggleController = {
  toast: (PendingToggle & { outcome: "success" | "failure" }) | null;
  isTogglePending: (user: ToggleUser, role: "admin" | "qa") => boolean;
  handleToggle: (user: ToggleUser, role: "admin" | "qa", next: boolean) => Promise<void>;
};
type ToggleArgs = {
  onToggleRole: (userId: string, role: "admin" | "qa", next: boolean) => unknown;
  initialPendingToggle?: PendingToggle | null;
  initialSucceededToggle?: PendingToggle | null;
  initialFailedToggle?: PendingToggle | null;
};

const hookModule = (await import("../../../dist/pages/eciperay/AdminUsersToggle.js")) as {
  useAdminUsersToggle: (args: ToggleArgs) => ToggleController;
};
const { useAdminUsersToggle } = hookModule;

const melody: ToggleUser = {
  id: "user-2",
  email: "melody@example.com",
  displayName: "Melody Sorensen",
  isAdmin: false,
  isQa: true,
};
const quinn: ToggleUser = {
  id: "user-4",
  email: "qa-friend@example.com",
  displayName: "Quinn Tester",
  isAdmin: true,
  isQa: false,
};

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

async function capture(args: ToggleArgs): Promise<ToggleController> {
  const { React, renderToString } = await loadProbe();
  let captured: ToggleController | undefined;
  function Probe(): null {
    captured = useAdminUsersToggle(args);
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

const noopToggle = () => undefined;

void test("useAdminUsersToggle is exported from the built module", () => {
  assert.equal(typeof useAdminUsersToggle, "function");
});

void test("no seeds: no toast, and nothing is pending", async () => {
  const controller = await capture({ onToggleRole: noopToggle });
  assert.equal(controller.toast, null);
  assert.equal(controller.isTogglePending(melody, "admin"), false);
  assert.equal(controller.isTogglePending(melody, "qa"), false);
});

void test("a seeded pending toggle matches only its own user and role", async () => {
  const controller = await capture({
    onToggleRole: noopToggle,
    initialPendingToggle: { userId: "user-2", role: "admin", next: true },
  });
  assert.equal(controller.isTogglePending(melody, "admin"), true, "the seeded toggle is pending");
  assert.equal(controller.isTogglePending(melody, "qa"), false, "the row's other role is unaffected");
  assert.equal(controller.isTogglePending(quinn, "admin"), false, "other rows are unaffected");
});

void test("seeded outcomes become the toast, and a failed seed wins over a succeeded one", async () => {
  const succeeded = await capture({
    onToggleRole: noopToggle,
    initialSucceededToggle: { userId: "user-2", role: "qa", next: false },
  });
  assert.deepEqual(succeeded.toast, {
    userId: "user-2",
    role: "qa",
    next: false,
    outcome: "success",
  });
  const both = await capture({
    onToggleRole: noopToggle,
    initialSucceededToggle: { userId: "user-2", role: "qa", next: false },
    initialFailedToggle: { userId: "user-4", role: "admin", next: true },
  });
  assert.deepEqual(
    both.toast,
    { userId: "user-4", role: "admin", next: true, outcome: "failure" },
    "the failure seed takes precedence when both are supplied",
  );
});

void test("handleToggle reports the user, role, and next value through the host callback", async () => {
  const calls: [string, string, boolean][] = [];
  const controller = await capture({
    onToggleRole: (userId, role, next) => {
      calls.push([userId, role, next]);
    },
  });
  await controller.handleToggle(melody, "qa", false);
  await controller.handleToggle(quinn, "admin", false);
  assert.deepEqual(calls, [
    ["user-2", "qa", false],
    ["user-4", "admin", false],
  ]);
});

void test("handleToggle settles even when the host callback reports failure or throws", async () => {
  const failing = await capture({ onToggleRole: () => false });
  await failing.handleToggle(melody, "admin", true);
  const throwing = await capture({
    onToggleRole: () => {
      throw new Error("host failure");
    },
  });
  await throwing.handleToggle(melody, "admin", true);
  // Reaching here is the assertion: neither a `false` result
  // nor a rejection escapes handleToggle — the hook converts
  // both into the failure toast on a mounted tree.
});
