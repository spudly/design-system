/**
 * Helpers for design-system/no-source-reads-in-tests (#772): the
 * static path analysis the rule runs over a read call's target —
 * which string fragments an expression can produce, whether those
 * fragments name a JS/TS source file (and not the audit's LEGIT
 * class: dist output and declaration files), and whether an
 * expression derives from a `readdirSync` enumeration. Split out of
 * noSourceReadsInTests.ts for the shared max-lines cap, the same
 * way noMarginSpacing.ts derives its prop set from styleProps.ts.
 */

export const READ_FUNCTIONS = new Set([
  "readFileSync",
  "readFile",
  "existsSync",
  "createReadStream",
  "readdirSync",
]);

const SOURCE_EXTENSION = /\.(?:ts|tsx|js|jsx|mts|cts|mjs|cjs)$/;
const SOURCE_TEMPLATE_TAIL = /\.(?:ts|tsx|js|jsx|mts|cts|mjs|cjs)$/;

// The structural shape of the parser nodes these helpers walk:
// they dispatch on `type` and read only the fields below, not the
// parser's full ESTree types.
export type AstNode = {
  type: string;
  name?: string;
  value?: string | number | boolean | null | AstNode;
  quasis?: { value: { cooked?: string | null } }[];
  left?: AstNode;
  right?: AstNode;
  object?: AstNode;
  property?: AstNode;
  callee?: AstNode;
  arguments?: AstNode[];
  elements?: (AstNode | null)[];
  properties?: AstNode[];
  argument?: AstNode;
  id?: AstNode | null;
  init?: AstNode | null;
  parent?: AstNode;
  params?: AstNode[];
  [key: string]: unknown;
};

export function calleeName(callee: AstNode): string | undefined {
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression" && callee.property?.type === "Identifier") {
    return callee.property.name;
  }
  return undefined;
}

/** String fragments from every child expression in a list. */
function fragmentsOfChildren(
  children: (AstNode | null | undefined)[],
  variables: Map<string, AstNode>,
  depth: number,
): string[] {
  return children.flatMap((child) => stringFragments(child, variables, depth));
}

/** The value nodes an object expression's properties contribute. */
function objectPropertyValues(node: AstNode): AstNode[] {
  return (node.properties ?? []).map((prop) =>
    prop.type === "Property" ? (prop.value as AstNode) : prop,
  );
}

/** The literal fragments a template literal's quasis contribute. */
function templateFragments(node: AstNode): string[] {
  return (node.quasis ?? []).map((quasi) => quasi.value.cooked ?? "").filter(Boolean);
}

/** All statically known string fragments inside an expression. */
export function stringFragments(
  node: AstNode | null | undefined,
  variables: Map<string, AstNode>,
  depth = 0,
): string[] {
  if (!node || depth > 6) return [];
  const nextDepth = depth + 1;
  if (node.type === "Literal") return typeof node.value === "string" ? [node.value] : [];
  if (node.type === "TemplateLiteral") return templateFragments(node);
  if (node.type === "BinaryExpression") {
    return fragmentsOfChildren([node.left, node.right], variables, nextDepth);
  }
  if (node.type === "CallExpression") {
    return fragmentsOfChildren(node.arguments ?? [], variables, nextDepth);
  }
  if (node.type === "Identifier") {
    const init = variables.get(node.name);
    return init ? stringFragments(init, variables, nextDepth) : [];
  }
  if (node.type === "MemberExpression") return stringFragments(node.object, variables, nextDepth);
  if (node.type === "ArrayExpression") {
    return fragmentsOfChildren(node.elements ?? [], variables, nextDepth);
  }
  if (node.type === "ObjectExpression") {
    return fragmentsOfChildren(objectPropertyValues(node), variables, nextDepth);
  }
  if (node.type === "SpreadElement") return stringFragments(node.argument, variables, nextDepth);
  return [];
}

/** The variable name an arrow function is assigned to, if any. */
export function arrowFunctionName(node: AstNode): string | undefined {
  const parent = node.parent;
  const isDeclarator = parent?.type === "VariableDeclarator" && parent.id?.type === "Identifier";
  return isDeclarator ? parent.id.name : undefined;
}

/** The identifier parameter names a function node declares. */
export function paramNamesOf(node: AstNode): string[] {
  return (node.params ?? []).flatMap((p) =>
    p.type === "Identifier" && p.name !== undefined ? [p.name] : [],
  );
}

/** Whether an expression is (or is built from) a readdirSync result. */
export function derivesFromReaddir(
  node: AstNode | null | undefined,
  variables: Map<string, AstNode>,
  enumeratorHelpers: Set<string>,
  depth = 0,
): boolean {
  if (!node || depth > 6) return false;
  if (node.type === "Identifier") {
    const init = variables.get(node.name);
    return init ? derivesFromReaddir(init, variables, enumeratorHelpers, depth + 1) : false;
  }
  if (node.type === "MemberExpression") {
    return derivesFromReaddir(node.object, variables, enumeratorHelpers, depth + 1);
  }
  if (node.type !== "CallExpression") return false;
  if (node.callee && calleeName(node.callee) === "readdirSync") return true;
  const helperName = node.callee?.type === "Identifier" ? node.callee.name : undefined;
  if (helperName !== undefined && enumeratorHelpers.has(helperName)) return true;
  return (node.arguments ?? []).some((arg) =>
    derivesFromReaddir(arg, variables, enumeratorHelpers, depth + 1),
  );
}

function isDistFragment(f: string): boolean {
  return f.endsWith(".d.ts") || f === "dist" || f.includes("/dist/");
}

export function isLegitTarget(fragments: string[]): boolean {
  return fragments.some((f) => isDistFragment(f) || f.startsWith("dist/"));
}

export function isSourceTarget(fragments: string[]): boolean {
  return fragments.some((f) => SOURCE_EXTENSION.test(f) || SOURCE_TEMPLATE_TAIL.test(f.trim()));
}

export function sourceFragmentOf(fragments: string[]): string | undefined {
  return fragments.find((fragment) => SOURCE_EXTENSION.test(fragment));
}

export function isSourceDirectory(fragments: string[]): boolean {
  return fragments.some((f) => f === "src" || f.endsWith("/src") || f.startsWith("src/"));
}

/** Every identifier name appearing anywhere under a node. */
export function identifiersIn(node: unknown, out: Set<string> = new Set(), depth = 0): Set<string> {
  if (!node || typeof node !== "object" || depth > 8) return out;
  const record = node as { type?: string; name?: string };
  if (record.type === "Identifier" && typeof record.name === "string") out.add(record.name);
  for (const key of Object.keys(node)) {
    if (key === "parent") continue;
    const value = (node as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      for (const child of value) identifiersIn(child, out, depth + 1);
    } else if (value && typeof value === "object" && "type" in value && value.type) {
      identifiersIn(value, out, depth + 1);
    }
  }
  return out;
}
