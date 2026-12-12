/**
 * Shared element-tree inspection helpers for the page contract
 * tests (#979).
 *
 * The page tests walk element trees by component type, so they
 * share the same collectors. Each file used to carry its own
 * copy; they live here now. (Per-file `textOf` variants stay
 * local: they differ — some keep only string children, some
 * normalize whitespace.)
 */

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

/**
 * Expand a directly-called component's tree through its LOCAL
 * subcomponents: an element whose type is a plain function outside
 * the caller's known (built-surface) types is a module-local helper
 * (for example AdminUsersRow's role toggle), which a direct call
 * leaves unrendered, hiding its children from the collectors above.
 * Calling the local function with its props yields its tree; known
 * types stay elements. Only plain, hook-free local components can
 * be expanded this way — the split-out helpers' exact shape.
 */
export function expandLocalComponents(
  node: unknown,
  knownTypes: ReadonlySet<unknown>,
): unknown {
  if (node === null || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    return node.map((child) => expandLocalComponents(child, knownTypes));
  }
  const element = node as TypedTestElement;
  if ("type" in element && "props" in element) {
    if (typeof element.type === "function" && !knownTypes.has(element.type)) {
      const rendered = (element.type as (props: Record<string, unknown>) => unknown)(
        element.props,
      );
      return expandLocalComponents(rendered, knownTypes);
    }
    return {
      ...element,
      props: {
        ...element.props,
        children: expandLocalComponents(element.props.children, knownTypes),
      },
    };
  }
  return node;
}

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

