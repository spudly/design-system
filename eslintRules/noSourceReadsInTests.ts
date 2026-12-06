/**
 * design-system/no-source-reads-in-tests — test files must not read
 * JS/TS source files (#772, split from #733).
 *
 * Stephen's decision (2026-11-20, on #733): tests that read a source
 * file with `readFileSync` and pin exact source strings protect
 * spelling, not behavior — a refactor that preserves behavior still
 * fails them, and the pins distort implementations (the #707/#731
 * Badge contortion). Behavioral contracts convert to prop-capture
 * mock tests under #733; this rule is the guard that stops new
 * source scans from being written.
 *
 * What the rule flags, in a file the config scopes it to (test
 * files): a filesystem read — `readFileSync`, `readFile`,
 * `existsSync`, `createReadStream`, or a directory enumeration via
 * `readdirSync` — whose target statically resolves to a JS/TS
 * source file or a source directory:
 *
 * 1. Any string fragment of the target path ends in a source
 *    extension (.ts/.tsx/.js/.jsx/.mts/.cts/.mjs/.cjs), including
 *    template fragments like `${name}.tsx` and `join(...)` segment
 *    lists — UNLESS the target is a declaration file (.d.ts) or
 *    lives under a `dist/` directory: built-output checks are
 *    legitimate (the #733 audit's LEGIT class).
 * 2. The target is built from a variable assigned the result of
 *    `readdirSync` over a source directory (the enumerate-then-read
 *    pattern), or is itself a `readdirSync` over a directory under
 *    `src/`.
 *
 * Reads of data files (.json, .md, .css, .html, package.json) and
 * dist output are NOT flagged — the audit classified those as
 * legitimate and they stay.
 *
 * Adoption (#772): wired at "warn" for test files in
 * eslint.config.ts; promoted to "error" in #981 once #733's
 * conversion tranches and the #981 burn-down converted or deleted
 * the remaining source-reading tests. The rule's own test validates
 * it against the repository's test files directly.
 */

import {
  READ_FUNCTIONS,
  arrowFunctionName,
  calleeName,
  derivesFromReaddir,
  identifiersIn,
  isLegitTarget,
  isSourceDirectory,
  isSourceTarget,
  paramNamesOf,
  sourceFragmentOf,
  stringFragments,
  type AstNode,
} from "./noSourceReadsInTestsHelpers.js";
import { registerDestructuredVariables } from "./noSourceReadsInTestsVariables.js";

// Only the report surface of ESLint's rule context is used here.
type RuleContext = {
  report: (descriptor: { node: unknown; messageId: string; data?: Record<string, string> }) => void;
};

const enumeratorHelpers = new Set<string>();

function createRuleState() {
  enumeratorHelpers.clear();
  const variables = new Map<string, AstNode>();
  // Local source-read helpers: a function whose body passes one of
  // its parameters into a filesystem read (e.g.
  // `const readSource = (rel) => readFileSync(join(root, rel))`).
  // Calls to such a helper with a source-path argument are flagged
  // at the call site, where the target is statically known.
  const helpers = new Map<string, number>(); // name -> parameter index
  const functionStack: { name: string | undefined; params: string[] }[] = [];
  function registerHelper(paramName: string) {
    const fn = functionStack.at(-1);
    if (!fn || !fn.name) return;
    const index = fn.params.indexOf(paramName);
    if (index !== -1) helpers.set(fn.name, index);
  }
  function pushFunction(node: AstNode, name?: string) {
    functionStack.push({ name: name ?? node.id?.name, params: paramNamesOf(node) });
  }
  return { variables, helpers, functionStack, registerHelper, pushFunction };
}

type RuleState = ReturnType<typeof createRuleState>;

function functionTrackingVisitors(state: RuleState) {
  const pop = () => {
    state.functionStack.pop();
  };
  const push = (node: AstNode) => {
    state.pushFunction(node);
  };
  return {
    FunctionDeclaration: push,
    "FunctionDeclaration:exit": pop,
    FunctionExpression: push,
    "FunctionExpression:exit": pop,
    ArrowFunctionExpression: (node: AstNode) => {
      state.pushFunction(node, arrowFunctionName(node));
    },
    "ArrowFunctionExpression:exit": pop,
  };
}

function handleVariableDeclarator(node: AstNode, variables: Map<string, AstNode>) {
  if (node.id.type === "ArrayPattern" || node.id.type === "ObjectPattern") {
    // Destructured loop/table variables (e.g. `const [name, rel] of
    // pages`): each element name maps to the whole initializer, so
    // its string fragments stay reachable.
    registerDestructuredVariables(node, variables);
    return;
  }
  if (node.id.type !== "Identifier") return;
  const grandparent = node.parent?.parent;
  const isLoopVariable =
    grandparent?.type === "ForOfStatement" || grandparent?.type === "ForInStatement";
  if (node.init) variables.set(node.id.name, node.init);
  else if (isLoopVariable) variables.set(node.id.name, grandparent.right);
}

function checkHelperCall(node: AstNode, name: string, state: RuleState, context: RuleContext) {
  // A call to a local source-read helper with a source path.
  const paramIndex = state.helpers.get(name);
  if (paramIndex === undefined) return;
  const arg = node.arguments[paramIndex];
  if (!arg) return;
  const fragments = stringFragments(arg, state.variables);
  const isSource = !isLegitTarget(fragments) && isSourceTarget(fragments);
  if (isSource) context.report({ node, messageId: "dynamicSourceRead" });
}

function registerParameterReads(target: AstNode, state: RuleState) {
  // A read through one of the enclosing function's parameters
  // makes that function a source-read helper (flagged at its
  // call sites, where the path is statically known).
  const fn = state.functionStack.at(-1);
  if (!fn) return;
  for (const id of identifiersIn(target)) {
    if (fn.params.includes(id)) state.registerHelper(id);
  }
}

function handleReaddirCall(
  node: AstNode,
  fragments: string[],
  state: RuleState,
  context: RuleContext,
) {
  if (isSourceDirectory(fragments)) {
    context.report({ node, messageId: "dynamicSourceRead" });
  }
  // A readdir over a parameter makes the enclosing function an
  // enumerator helper: files it yields are source reads at the
  // eventual readFileSync call.
  const fn = state.functionStack.at(-1);
  if (fn?.name) enumeratorHelpers.add(fn.name);
}

function handleCallExpression(node: AstNode, context: RuleContext, state: RuleState) {
  const name = node.callee ? calleeName(node.callee) : undefined;
  if (!name) return;
  if (!READ_FUNCTIONS.has(name)) {
    checkHelperCall(node, name, state, context);
    return;
  }
  const target = node.arguments[0];
  if (!target) return;
  registerParameterReads(target, state);
  const fragments = stringFragments(target, state.variables);
  if (isLegitTarget(fragments)) return;
  if (isSourceTarget(fragments)) {
    const sourceFragment = sourceFragmentOf(fragments);
    context.report({ node, messageId: "sourceRead", data: { target: sourceFragment ?? name } });
    return;
  }
  if (name === "readdirSync") {
    handleReaddirCall(node, fragments, state, context);
    return;
  }
  const fromTarget = derivesFromReaddir(target, state.variables, enumeratorHelpers);
  const fromNode = derivesFromReaddir(node, state.variables, enumeratorHelpers);
  if (fromTarget || fromNode) context.report({ node, messageId: "dynamicSourceRead" });
}

const noSourceReadsInTests = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Test files must not read JS/TS source files: source-string pins protect spelling, not behavior. Convert the assertion to a behavioral or prop-capture test instead.",
    },
    messages: {
      sourceRead:
        "Tests must not read source files ('{{target}}'). Source-string pins protect spelling, not behavior — assert the behavior (rendering or prop-capture) instead. See #733/#772.",
      dynamicSourceRead:
        "Tests must not read source files through a directory enumeration. Source-string pins protect spelling, not behavior — assert the behavior (rendering or prop-capture) instead. See #733/#772.",
    },
    schema: [],
  },
  create(context: RuleContext) {
    const state = createRuleState();
    return {
      ...functionTrackingVisitors(state),
      VariableDeclarator(node: AstNode) {
        handleVariableDeclarator(node, state.variables);
      },
      CallExpression(node: AstNode) {
        handleCallExpression(node, context, state);
      },
    };
  },
};

export default { rules: { "no-source-reads-in-tests": noSourceReadsInTests } };
