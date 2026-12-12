/**
 * Tests for AdminUsersRow (#1032 tranche 9): one user row of
 * AdminUsersPage — the row is a plain function, so it is
 * called directly and its element tree inspected, and
 * SSR-rendered for the visible text.
 *
 * The pins: the identity line (display name over the email,
 * email alone when unnamed), role badges only for roles
 * held, controlled toggles reflecting the user's flags (the
 * row never flips locally — a change reports through
 * onToggle with user, role, and next), the pending toggle's
 * spinner + disabled state, the own-account Admin lock with
 * its hint, and the delete action's gating (handler present
 * and canDelete not false), accessible name, and pending
 * spinner.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  expandLocalComponents,
  findAllByType,
  findBehaviorElements,
} from "../../../test/elementTree.js";
import { loadDistPageRuntime } from "../../../test/distPageRuntime.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadDistPageRuntime({
    "pages/eciperay/AdminUsersRow.js": ["AdminUsersRow"],
    "pages/eciperay/AdminUsersCopy.js": ["adminUsersPageCopyDefaults"],
  });
}

type RowComponent = (props: Record<string, unknown>) => unknown;
type RowUser = {
  id: string;
  email: string;
  displayName: string | null;
  isAdmin: boolean;
  isQa: boolean;
  isCurrentUser?: boolean;
  canDelete?: boolean;
};

const melody: RowUser = {
  id: "user-2",
  email: "melody@example.com",
  displayName: "Melody Sorensen",
  isAdmin: true,
  isQa: true,
};
const unnamed: RowUser = {
  id: "user-3",
  email: "baker@example.com",
  displayName: null,
  isAdmin: false,
  isQa: false,
};

function rowProps(
  runtime: Record<string, unknown>,
  user: RowUser,
  extra: Record<string, unknown> = {},
) {
  return {
    user,
    copy: runtime.adminUsersPageCopyDefaults,
    isTogglePending: () => false,
    onToggle: () => {},
    isDeletePending: () => false,
    ...extra,
  };
}

// The toggles live inside the module-local AdminUsersRoleToggle
// subcomponent, which a direct call leaves unrendered — expand it so
// the Switch/Spinner collectors can see into it.
function expand(tree: unknown, runtime: Record<string, unknown>): unknown {
  return expandLocalComponents(tree, new Set(Object.values(runtime)));
}

void test("AdminUsersRow is exported from the built module", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.AdminUsersRow, "function");
});

void test("the identity line shows the display name over the email, and both role badges for roles held", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const elements = findBehaviorElements(Row(rowProps(runtime, melody)));
  const texts = new Set(
    elements
      .filter((element) => element.type === runtime.Text)
      .map((element) => element.props.children),
  );
  assert.ok(texts.has("Melody Sorensen"), "the display name heads the row");
  assert.ok(texts.has("melody@example.com"), "the email renders under the name");
  const badges = findAllByType(Row(rowProps(runtime, melody)), runtime.Badge);
  assert.deepEqual(
    badges.map((badge) => [badge.props.tone, badge.props.children]),
    [
      ["info", "Admin"],
      ["accent", "QA"],
    ],
    "Admin (info) and QA (accent) badges render in that order",
  );
});

void test("an unnamed user heads the row with the email alone and renders no badges", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const tree = Row(rowProps(runtime, unnamed));
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.deepEqual(
    texts.filter((text) => text === "baker@example.com").length,
    1,
    "the email renders once, as the heading — no duplicate hint line",
  );
  assert.equal(findAllByType(tree, runtime.Badge).length, 0, "no roles held, no badges");
});

void test("the toggles are controlled by the user's flags and report changes through onToggle", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const calls: [RowUser, string, boolean][] = [];
  const tree = expand(
    Row(
      rowProps(runtime, melody, {
        onToggle: (user: RowUser, role: string, next: boolean) => {
          calls.push([user, role, next]);
        },
      }),
    ),
    runtime,
  );
  const switches = findAllByType(tree, runtime.Switch);
  assert.equal(switches.length, 2, "one toggle per role");
  assert.deepEqual(
    switches.map((toggle) => [toggle.props.label, toggle.props.checked, toggle.props.disabled]),
    [
      ["Admin", true, false],
      ["QA", true, false],
    ],
    "each toggle reflects the user's current flag for its role",
  );
  const onCheckedChange = switches[0]?.props.onCheckedChange as (next: boolean) => void;
  onCheckedChange(false);
  assert.deepEqual(
    calls,
    [[melody, "admin", false]],
    "a toggle change reports user, role, and next",
  );
});

void test("only the pending toggle disables and spins; the own-account Admin toggle locks with its hint", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const pendingTree = expand(
    Row(
      rowProps(runtime, melody, {
        isTogglePending: (user: RowUser, role: string) => role === "qa",
      }),
    ),
    runtime,
  );
  const pendingSwitches = findAllByType(pendingTree, runtime.Switch);
  assert.deepEqual(
    pendingSwitches.map((toggle) => toggle.props.disabled),
    [false, true],
    "only the in-flight QA toggle disables",
  );
  assert.equal(
    findAllByType(pendingTree, runtime.Spinner).length,
    1,
    "exactly one Saving spinner renders, beside the pending toggle",
  );

  const ownTree = expand(Row(rowProps(runtime, { ...melody, isCurrentUser: true })), runtime);
  const ownSwitches = findAllByType(ownTree, runtime.Switch);
  assert.deepEqual(
    ownSwitches.map((toggle) => toggle.props.disabled),
    [true, false],
    "the own-account Admin toggle locks; the QA toggle stays live",
  );
  const ownTexts = findBehaviorElements(ownTree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(
    ownTexts.includes("You can't remove your own Admin role."),
    "the lock's reason renders",
  );
});

void test("the delete action renders only with a handler and canDelete not false, names the user, and reports the row's user", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const requested: RowUser[] = [];
  const withDelete = Row(
    rowProps(runtime, melody, {
      onDeleteRequest: (user: RowUser) => {
        requested.push(user);
      },
    }),
  );
  const buttons = findAllByType(withDelete, runtime.Button);
  assert.equal(buttons.length, 1, "exactly the delete action renders");
  const deleteButton = buttons[0];
  assert.ok(deleteButton);
  assert.equal(deleteButton.props.accessibilityLabel, "Delete account for Melody Sorensen");
  assert.equal(deleteButton.props.children, "Delete account");
  assert.equal(deleteButton.props.variant, "danger");
  (deleteButton.props.onPress as () => void)();
  assert.deepEqual(requested, [melody], "pressing it reports the row's user");

  const noHandler = Row(rowProps(runtime, melody));
  assert.equal(findAllByType(noHandler, runtime.Button).length, 0, "no handler, no delete action");
  const refused = Row(
    rowProps(runtime, { ...melody, canDelete: false }, { onDeleteRequest: () => {} }),
  );
  assert.equal(
    findAllByType(refused, runtime.Button).length,
    0,
    "canDelete false omits the action",
  );
});

void test("a pending deletion disables the delete action and spins beside it", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const tree = expand(
    Row(
      rowProps(runtime, melody, {
        isDeletePending: () => true,
        onDeleteRequest: () => {},
      }),
    ),
    runtime,
  );
  const button = findAllByType(tree, runtime.Button)[0];
  assert.ok(button);
  assert.equal(button.props.disabled, true);
  const spinners = findAllByType(tree, runtime.Spinner);
  assert.equal(spinners.length, 1);
  assert.equal(spinners[0]?.props.label, "Deleting");
});

void test("SSR: the row renders the name, email, badges, and toggle labels as visible text", async () => {
  const runtime = await loadRuntime();
  const Row = runtime.AdminUsersRow as RowComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(
    React.createElement(Row, rowProps(runtime, melody, { onDeleteRequest: () => {} })),
  );
  for (const text of ["Melody Sorensen", "melody@example.com", "Admin", "QA", "Delete account"]) {
    assert.ok(html.includes(text), `the row renders "${text}"`);
  }
});
