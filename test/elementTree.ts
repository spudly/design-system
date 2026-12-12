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

