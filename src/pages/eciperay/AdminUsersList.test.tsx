/**
 * Tests for AdminUsersList (#1032 tranche 9): the list
 * section of AdminUsersPage — a plain function, called
 * directly with its element tree inspected, plus SSR for the
 * rendered states.
 *
 * The pins: state precedence (loading skeletons over
 * load-failed over empty over no-results over rows), the
 * load-failed retry wiring (action only when the host
 * supplies onRetry), exactly the page slice rendering as
 * rows in order, and the pagination controls — status text
 * from the copy template, Previous/Next disabled at the
 * bounds, presses reporting the adjacent page index, and no
 * pagination row for a single page.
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
    "pages/eciperay/AdminUsersList.js": ["AdminUsersList"],
    "pages/eciperay/AdminUsersRow.js": ["AdminUsersRow"],
    "pages/eciperay/AdminUsersCopy.js": ["adminUsersPageCopyDefaults"],
  });
}

type ListComponent = (props: Record<string, unknown>) => unknown;
type ListUser = {
  id: string;
  email: string;
  displayName: string | null;
  isAdmin: boolean;
  isQa: boolean;
};

const sampleUsers: ListUser[] = [
  {
    id: "user-1",
    email: "stephen@example.com",
    displayName: "Stephen Sorensen",
    isAdmin: true,
    isQa: true,
  },
  {
    id: "user-2",
    email: "melody@example.com",
    displayName: "Melody Sorensen",
    isAdmin: false,
    isQa: true,
  },
  { id: "user-3", email: "baker@example.com", displayName: null, isAdmin: false, isQa: false },
];

function listProps(runtime: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  return {
    copy: runtime.adminUsersPageCopyDefaults,
    users: sampleUsers,
    filteredUsers: sampleUsers,
    pageUsers: sampleUsers,
    loading: false,
    loadFailed: false,
    currentPage: 0,
    pageCount: 1,
    onPageChange: () => {},
    isTogglePending: () => false,
    onToggle: () => {},
    isDeletePending: () => false,
    ...extra,
  };
}

const onToggle = () => {};
const onDeleteRequest = () => {};

void test("AdminUsersList is exported from the built module", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.AdminUsersList, "function");
});

void test("loading renders exactly three skeleton cards and no rows or empty states", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  // The skeleton rows live inside the module-local AdminUsersLoading
  // subcomponent, which a direct call leaves unrendered — expand it.
  const tree = expandLocalComponents(
    List(listProps(runtime, { loading: true, users: [], filteredUsers: [], pageUsers: [] })),
    new Set(Object.values(runtime)),
  );
  assert.equal(findAllByType(tree, runtime.Card).length, 3, "three skeleton row cards");
  assert.equal(findAllByType(tree, runtime.BoxSkeleton).length, 9, "three bones per skeleton row");
  assert.equal(findAllByType(tree, runtime.AdminUsersRow).length, 0, "no real rows while loading");
  assert.equal(findAllByType(tree, runtime.EmptyState).length, 0, "no empty state while loading");
});

void test("load-failed renders its empty state, with the retry action only when the host supplies one", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  let retries = 0;
  const withRetry = List(
    listProps(runtime, {
      loadFailed: true,
      onRetry: () => {
        retries += 1;
      },
    }),
  );
  const failedState = findAllByType(withRetry, runtime.EmptyState)[0];
  assert.ok(failedState);
  assert.equal(failedState.props.title, "Couldn't load the user list.");
  assert.equal(failedState.props.actionLabel, "Try again");
  (failedState.props.onAction as () => void)();
  assert.equal(retries, 1, "the retry action reports through onRetry");

  const noRetry = List(listProps(runtime, { loadFailed: true }));
  const bareState = findAllByType(noRetry, runtime.EmptyState)[0];
  assert.ok(bareState);
  assert.equal(bareState.props.actionLabel, undefined, "no retry action without onRetry");
  assert.equal(bareState.props.onAction, undefined);
});

void test("an empty user list and a filter matching nothing render their distinct empty states", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  const empty = List(listProps(runtime, { users: [], filteredUsers: [], pageUsers: [] }));
  const emptyState = findAllByType(empty, runtime.EmptyState)[0];
  assert.ok(emptyState);
  assert.equal(emptyState.props.title, "No users yet.");
  assert.equal(emptyState.props.announce, undefined, "the plain empty state does not announce");

  const noResults = List(listProps(runtime, { filteredUsers: [], pageUsers: [] }));
  const noResultsState = findAllByType(noResults, runtime.EmptyState)[0];
  assert.ok(noResultsState);
  assert.equal(noResultsState.props.title, "No users match your search.");
  assert.equal(noResultsState.props.announce, true, "the no-results state announces");
});

void test("exactly the page slice renders as rows, in order, with the handlers forwarded", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  const tree = List(
    listProps(runtime, { pageUsers: [sampleUsers[1], sampleUsers[2]], onToggle, onDeleteRequest }),
  );
  const rows = findAllByType(tree, runtime.AdminUsersRow);
  assert.deepEqual(
    rows.map((row) => (row.props.user as ListUser).id),
    ["user-2", "user-3"],
    "the page slice renders in host order — the un-paged first user does not render",
  );
  assert.equal(rows[0].props.onToggle, onToggle, "the toggle handler forwards unchanged");
  assert.equal(
    rows[0].props.onDeleteRequest,
    onDeleteRequest,
    "the delete handler forwards unchanged",
  );

  const noDelete = List(listProps(runtime));
  assert.equal(
    findAllByType(noDelete, runtime.AdminUsersRow)[0].props.onDeleteRequest,
    undefined,
    "no delete handler crosses to the rows when the host omits it",
  );
});

void test("pagination: status from the copy template, bounds disable, presses report the adjacent index", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  const visited: number[] = [];
  const onPageChange = (pageIndex: number) => {
    visited.push(pageIndex);
  };
  const expand = (tree: unknown) =>
    expandLocalComponents(tree, new Set(Object.values(runtime)));
  const first = expand(List(listProps(runtime, { currentPage: 0, pageCount: 3, onPageChange })));
  const firstButtons = findAllByType(first, runtime.Button);
  assert.deepEqual(
    firstButtons.map((button) => [button.props.accessibilityLabel, button.props.disabled]),
    [
      ["Previous page of users", true],
      ["Next page of users", false],
    ],
    "on the first page only Previous is disabled",
  );
  const status = findBehaviorElements(first)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(status.includes("Page 1 of 3"), "the status fills the copy template");
  (firstButtons[1].props.onPress as () => void)();
  assert.deepEqual(visited, [1], "Next reports the following page index");

  const last = expand(List(listProps(runtime, { currentPage: 2, pageCount: 3, onPageChange })));
  const lastButtons = findAllByType(last, runtime.Button);
  assert.deepEqual(
    lastButtons.map((button) => button.props.disabled),
    [false, true],
    "on the last page only Next is disabled",
  );
  (lastButtons[0].props.onPress as () => void)();
  assert.deepEqual(visited, [1, 1], "Previous reports the preceding page index");

  const single = expand(List(listProps(runtime, { currentPage: 0, pageCount: 1 })));
  assert.equal(
    findAllByType(single, runtime.Button).length,
    0,
    "a single page renders no pagination",
  );
});

void test("SSR: the rows render their users' names in order", async () => {
  const runtime = await loadRuntime();
  const List = runtime.AdminUsersList as ListComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(React.createElement(List, listProps(runtime)));
  const stephen = html.indexOf("Stephen Sorensen");
  const melody = html.indexOf("Melody Sorensen");
  const baker = html.indexOf("baker@example.com");
  assert.ok(stephen !== -1 && melody !== -1 && baker !== -1, "every page user renders");
  assert.ok(stephen < melody && melody < baker, "the rows render in list order");
});
