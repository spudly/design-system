/**
 * Contract test for MemorizeReviewPage (spudly/design-system#49).
 *
 * Converted from source scans to runtime checks in #733
 * tranche 6a: the page is called directly and the element
 * tree it returns is inspected — the heading composing the
 * due count from the list itself, the nothing-due empty
 * state verbatim, the due list rendered through the shared
 * BoundedList with the rows' two outcome buttons reporting
 * the verse id ARE the rendered contract, observable
 * without reading source. Absences that are rendered
 * behavior (no invented dashboard stats, no Drill/Remove
 * actions, no status badge, no loading spinner) are
 * asserted on the returned tree and on the rows the list
 * renders. The former prop-type pins, barrel-as-source-
 * text, and story pins were deleted: type shape is enforced
 * by the TypeScript build and story coverage by the
 * story-parity tests (Stephen, 2026-11-20). The dist `.d.ts`
 * read below is a built-artifact read, not a source read,
 * and stays.
 */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { childElements, screenChildren } from "../../../test/elementTree.js";
import type { TestComponent, TestElement, TestNode } from "../../../test/elementTree.js";
import { loadShellPage } from "../../../test/loadShellPage.js";

// BoundedList imports react-native, whose Flow-typed source
// plain Node cannot parse; redirect the bare specifier to an
// inert stub before the page module is imported. The tests
// inspect the BoundedList element's props and call its
// renderItem — they never render the FlatList itself.

async function loadPage() {
  return loadShellPage<Record<string, unknown> & { MemorizeReviewPage: TestComponent }>(
    "pages/memorize/MemorizeReviewPage.js",
    { withList: true },
  );
}

function textOf(element: TestElement): string {
  const children = element.props.children;
  return (Array.isArray(children) ? children : [children])
    .map((c) => (typeof c === "string" ? c : ""))
    .join("");
}

const VERSES = [
  { id: "v1", reference: "Ether 12:27", text: "And if men come unto me" },
  { id: "v2", reference: "Moroni 10:4", text: "And when ye shall receive these things" },
];

function baseProps(overrides: Record<string, unknown> = {}) {
  return {
    verses: VERSES,
    onRememberedPress: (_id: string) => {
      /* noop */
    },
    onForgotPress: (_id: string) => {
      /* noop */
    },
    ...overrides,
  };
}

void test("MemorizeReviewPage is exported from the built pages barrel", async () => {
  const { MemorizeReviewPage } = await loadPage();
  assert.equal(typeof MemorizeReviewPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /MemorizeReviewPage/);
  assert.match(types, /type MemorizeReviewPageProps/);
});

void test("the heading carries the due count from the list; the empty state matches the app verbatim", async () => {
  const { MemorizeReviewPage, Text, EmptyState } = await loadPage();
  const [heading, list] = screenChildren(MemorizeReviewPage(baseProps()));
  assert.equal(heading.type, Text);
  assert.equal(heading.props.variant, "heading");
  assert.equal(textOf(heading), "Review (2 due)", "the heading composes the due count");
  assert.equal(typeof list.props.renderItem, "function", "a non-empty list renders rows");

  const [emptyHeading, emptyState] = screenChildren(MemorizeReviewPage(baseProps({ verses: [] })));
  assert.equal(textOf(emptyHeading), "Review", "the empty branch renders the bare heading");
  assert.equal(emptyState.type, EmptyState);
  assert.equal(emptyState.props.title, "Nothing due");
  assert.equal(
    emptyState.props.body,
    "Nice work.",
    "the nothing-due copy matches the app verbatim",
  );
  // #856: no host href -> no action; with browseHref the empty state
  // carries the success icon and the link-form Browse action.
  assert.equal(emptyState.props.actionHref, undefined);
  assert.equal(emptyState.props.icon, "success");
  const [, withAction] = screenChildren(
    MemorizeReviewPage(baseProps({ verses: [], browseHref: "/verses" })),
  );
  assert.equal(withAction.props.actionLabel, "Browse verses");
  assert.equal(withAction.props.actionHref, "/verses");
});

void test("the due list renders through the shared BoundedList in the plain shell", async () => {
  const { MemorizeReviewPage, BigFooterShell, ScreenContainer, BoundedList } = await loadPage();
  const tree = MemorizeReviewPage(baseProps());
  assert.equal(tree.type, BigFooterShell);
  assert.equal(tree.props.scrollMode, "content");
  assert.equal(
    (tree.props.children as TestElement).type,
    ScreenContainer,
    "the tab screens share the app's shell",
  );
  const list = screenChildren(tree)[1];
  assert.equal(list.type, BoundedList, "the due list renders through BoundedList (#119, #547)");
  assert.equal(list.props.data, VERSES, "the list data is the verses as-is");
  assert.equal(list.props.keyExtractor(VERSES[0]), "v1", "rows key off the verse id");
});

void test("row actions are exactly the two review outcomes, reporting the verse id", async () => {
  const { MemorizeReviewPage, Card, Text, ButtonRow, Button } = await loadPage();
  const remembered: string[] = [];
  const forgot: string[] = [];
  const tree = MemorizeReviewPage(
    baseProps({
      onRememberedPress: (id: string) => remembered.push(id),
      onForgotPress: (id: string) => forgot.push(id),
    }),
  );
  const list = screenChildren(tree)[1];
  const rowElement = list.props.renderItem({ item: VERSES[1] });
  const row = rowElement.type(rowElement.props);
  assert.equal(row.type, Card, "a due row is a card");
  const [reference, text, actions] = childElements(row);
  assert.equal(reference.type, Text);
  assert.equal(reference.props.variant, "subheading");
  assert.equal(reference.props.children, "Moroni 10:4");
  assert.equal(text.props.variant, "verse");
  assert.equal(text.props.children, VERSES[1].text);
  assert.equal(actions.type, ButtonRow);
  const [rememberedBtn, forgotBtn] = childElements(actions);
  assert.equal(rememberedBtn.type, Button);
  assert.equal(
    rememberedBtn.props.children,
    "I remembered it",
    "the primary outcome matches the app's",
  );
  assert.equal(rememberedBtn.props.size, "sm");
  rememberedBtn.props.onPress();
  assert.deepEqual(remembered, ["v2"], "remembered reports the row's verse id");
  assert.equal(forgotBtn.type, Button);
  assert.equal(forgotBtn.props.children, "I forgot it", "the secondary outcome matches the app's");
  assert.equal(forgotBtn.props.variant, "secondary");
  forgotBtn.props.onPress();
  assert.deepEqual(forgot, ["v2"], "forgot reports the row's verse id");
});

void test("the rendered tree has no invented dashboard, extra actions, badge, or loading state", async () => {
  const { MemorizeReviewPage } = await loadPage();
  const tree = MemorizeReviewPage(baseProps());
  const list = screenChildren(tree)[1];
  const rowElement = list.props.renderItem({ item: VERSES[0] });
  const types: string[] = [];
  const labels: string[] = [];
  const walk = (node: TestNode): void => {
    if (node === null || node === undefined || typeof node !== "object") {
      if (typeof node === "string") labels.push(node);
      return;
    }
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    if (typeof node.type === "function") types.push(node.type.name);
    walk(node.props.children);
  };
  walk(tree);
  walk(rowElement.type(rowElement.props));
  for (const banned of ["StatCard", "ProgressBar", "Badge", "Spinner", "FlatList"]) {
    assert.ok(!types.includes(banned), `the review page must not render a ${banned}`);
  }
  for (const bannedLabel of ["Drill", "Remove"]) {
    assert.ok(
      !labels.includes(bannedLabel),
      `"${bannedLabel}" is the Verses screen's action, not this screen's`,
    );
  }
});
