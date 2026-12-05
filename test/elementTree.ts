/**
 * Shared element-tree inspection types and helpers for the
 * page contract tests (#979).
 *
 * The memorize page tests call page components directly and
 * inspect the element trees they return, so they share the same
 * TestNode/TestProps/TestElement shapes and the same child
 * walkers. Each file used to carry its own copy; they live here
 * now. (Per-file `textOf` variants stay local: they differ —
 * some keep only string children, some normalize whitespace.)
 */

import assert from "node:assert/strict";

export type TestNode = TestElement | string | number | boolean | null | undefined | TestNode[];

type TestProps = {
  children?: TestNode;
  renderItem: (arg: { item: unknown }) => TestElement;
  keyExtractor: (item: unknown) => string;
  onPress: () => void;
  onReveal: () => void;
  onAction: () => void;
  actions: { label: string; onPress: () => void }[];
  [key: string]: unknown;
};

export type TestElement = {
  type: TestComponent;
  props: TestProps;
};

export type TestComponent = (props: Record<string, unknown>) => TestElement;

/**
 * Assert a memorize page tree is the BigFooterShell in content
 * scroll mode around the plain ScreenContainer (#979 final
 * tranche) — the shell pin the memorize page suites share.
 */
export function assertPlainShell(
  tree: TestElement,
  bigFooterShell: unknown,
  screenContainer: unknown,
): void {
  assert.equal(tree.type, bigFooterShell);
  assert.equal(tree.props.scrollMode, "content");
  assert.equal(
    (tree.props.children as TestElement).type,
    screenContainer,
    "the shell is the plain ScreenContainer (#547)",
  );
}

export function childElements(element: TestElement): TestElement[] {
  const children = element.props.children;
  return (Array.isArray(children) ? children : [children]) as TestElement[];
}

export function screenChildren(tree: TestElement): TestElement[] {
  const screen = tree.props.children as TestElement;
  const children = screen.props.children;
  return (Array.isArray(children) ? children : [children]) as TestElement[];
}

/** A minimal element shape for tests that walk trees by component type (#979 tranche 2). */
type TypedTestElement = { type: unknown; props: Record<string, unknown> };

/** Collect every element in a rendered tree whose type matches (#979 tranche 2). */
export function findAllByType(
  node: unknown,
  type: unknown,
  out: TypedTestElement[] = [],
): TypedTestElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByType(child, type, out);
    return out;
  }
  const element = node as TypedTestElement;
  if ("type" in element && "props" in element) {
    if (element.type === type) out.push(element);
    findAllByType(element.props.children, type, out);
  }
  return out;
}

/** Element shape for the behavior suites that walk every element in a tree, whatever its type (#979 tranche 4). */
export type BehaviorElement = { type: unknown; props: Record<string, unknown> };

/** Collect every element in a tree, in document order (#979 tranche 4). */
export function findBehaviorElements(
  node: unknown,
  out: BehaviorElement[] = [],
): BehaviorElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findBehaviorElements(child, out);
    return out;
  }
  const element = node as BehaviorElement;
  if ("type" in element && "props" in element) {
    out.push(element);
    findBehaviorElements(element.props.children, out);
  }
  return out;
}

/**
 * Collect component type names and string labels in a tree
 * (#979 tranche 4): the walk the memorize page suites used to
 * pin what a page must NOT render (banned components / labels).
 */
export function collectTreeTypesAndLabels(root: TestNode): { types: string[]; labels: string[] } {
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
  walk(root);
  return { types, labels };
}
