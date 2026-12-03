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

export type TestNode = TestElement | string | number | boolean | null | undefined | TestNode[];

export type TestProps = {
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

export function childElements(element: TestElement): TestElement[] {
  const children = element.props.children;
  return (Array.isArray(children) ? children : [children]) as TestElement[];
}

export function screenChildren(tree: TestElement): TestElement[] {
  const screen = tree.props.children as TestElement;
  const children = screen.props.children;
  return (Array.isArray(children) ? children : [children]) as TestElement[];
}
