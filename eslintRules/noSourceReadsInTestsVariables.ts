// Destructured-variable registration for
// design-system/no-source-reads-in-tests (#772): a destructured
// declarator's element names map to the whole initializer, so
// their string fragments stay reachable to the path analysis in
// noSourceReadsInTestsHelpers.ts. Split into its own module for
// the shared max-lines cap.

import type { AstNode } from "./noSourceReadsInTestsHelpers.js";

/**
 * Register a destructured declarator's element names in the
 * variable map: each element name maps to the whole initializer
 * (or, for a for-of/for-in declarator, to the iterated value), so
 * its string fragments stay reachable.
 */
export function registerDestructuredVariables(
  node: AstNode,
  variables: Map<string, AstNode>,
): void {
  const id = node.id;
  if (!id) return;
  let init = node.init ?? undefined;
  if (!init) {
    const grandparent = node.parent?.parent;
    if (
      grandparent &&
      (grandparent.type === "ForOfStatement" || grandparent.type === "ForInStatement")
    ) {
      init = grandparent.right;
    }
  }
  if (!init) return;
  const elements = id.type === "ArrayPattern" ? (id.elements ?? []) : (id.properties ?? []);
  for (const element of elements) {
    if (!element) continue;
    const target = element.type === "RestElement" ? element.argument : element;
    if (!target) continue;
    const value = target.type === "Property" ? target.value : undefined;
    const nameNode: AstNode = typeof value === "object" && value !== null ? value : target;
    if (nameNode.type === "Identifier" && nameNode.name !== undefined) {
      variables.set(nameNode.name, init);
    }
  }
}
