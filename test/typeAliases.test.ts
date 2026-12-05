/**
 * Type aliases, not interfaces (#214): Stephen's rule (PR #205 review —
 * "We should always use type aliases, not interfaces") as a CI guard.
 *
 * Converted in #981: the former whole-tree source sweep (every `.ts` /
 * `.tsx` file under `src/` scanned for `interface` declarations, plus
 * the Tamagui augmentation-block read) is DELETED. The header of the
 * sweep always said it stood in only until the TypeScript lint
 * restoration landed, when `@typescript-eslint/consistent-type-
 * definitions` set to `'type'` would supersede the text scan with a
 * parser-backed rule — that restoration HAS landed: `eslint.config.ts`
 * is a TypeScript config that spreads the shared `typescript` preset
 * from `@spudly/eslint-config`, and that preset sets
 * `'@typescript-eslint/consistent-type-definitions': ['warn', 'type']`
 * (verified in the installed preset when this conversion was made).
 * The lint rule is now the enforcement, including for the one
 * deliberate exception the sweep allowlisted: `TamaguiCustomConfig`
 * in `src/tamagui.config.ts`, which sits inside
 * `declare module "tamagui"` and merges with @tamagui/web's own
 * `export interface TamaguiCustomConfig` — that merging is Tamagui's
 * documented config-typing contract, and a type alias cannot merge
 * (it would be a duplicate identifier).
 *
 * What remains is the detector itself, exercised on synthetic
 * snippets (no file reads): its precision is pinned — declarations
 * are caught in their real forms (plain, exported, generic,
 * `extends`, `declare`, nested in blocks and template
 * interpolations), while the word "interface" in comments, strings,
 * template text and property positions is not a declaration.
 *
 * How the scanner works: a small lexer blanks comments and string /
 * template literal spans (newlines and length preserved, so indexes
 * line up with the raw source) and the declaration pattern is matched
 * over what remains. Code inside template interpolations is NOT
 * blanked — a function body in `${ ... }` can legally declare an
 * interface, so interpolations are scanned as code. A quote opens a
 * string only in expression position (after an operator, opener,
 * separator, or a keyword such as `return`/`from`), so an apostrophe
 * in JSX text ("Don't") never starts a phantom string. Regex literals
 * are not modelled; a `/` that opens a regex containing a quote could
 * desync the lexer — no such pattern exists under `src/` today.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

const STRING_KEYWORDS = new Set([
  "return",
  "case",
  "typeof",
  "instanceof",
  "in",
  "of",
  "new",
  "delete",
  "void",
  "yield",
  "await",
  "from",
  "import",
  "else",
  "do",
  "throw",
]);
const STRING_PREV_CHARS = new Set("([{,;:=!&|?+-*/%<>^~");

/** Scanner state: quote mode plus a stack of open constructs. */
type Scanner = {
  quote: "line" | "block" | "single" | "double" | null;
  stack: string[];
  prev: string;
  prevWord: string;
};

type StepResult = [string, number];

function createScanner(): Scanner {
  return { quote: null, stack: [], prev: "", prevWord: "" };
}

function noteEmitted(scanner: Scanner, text: string) {
  for (const ch of text) {
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") continue;
    if (/[\w$]/.test(ch)) {
      scanner.prevWord += ch;
    } else {
      scanner.prevWord = "";
    }
    scanner.prev = ch;
  }
}

function isStringPosition(scanner: Scanner) {
  return (
    scanner.prev === "" ||
    STRING_PREV_CHARS.has(scanner.prev) ||
    STRING_KEYWORDS.has(scanner.prevWord)
  );
}

function stepComment(scanner: Scanner, ch: string, next: string): StepResult {
  if (scanner.quote === "line") {
    if (ch === "\n") scanner.quote = null;
    return [ch === "\n" ? "\n" : " ", 1];
  }
  if (ch === "*" && next === "/") {
    scanner.quote = null;
    return ["  ", 2];
  }
  return [ch === "\n" ? "\n" : " ", 1];
}

function stepQuoted(scanner: Scanner, ch: string): StepResult {
  const quoteChar = scanner.quote === "single" ? "'" : '"';
  if (ch === "\\") return ["  ", 2];
  if (ch === quoteChar || ch === "\n") {
    scanner.quote = null;
    return [ch === "\n" ? "\n" : " ", 1];
  }
  return [" ", 1];
}

function stepTemplateText(scanner: Scanner, ch: string, next: string): StepResult {
  if (ch === "\\") return ["  ", 2];
  if (ch === "`") {
    scanner.stack.pop();
    return [" ", 1];
  }
  if (ch === "$" && next === "{") {
    scanner.stack.push("${");
    return ["  ", 2];
  }
  return [ch === "\n" ? "\n" : " ", 1];
}

function stepCodeQuote(scanner: Scanner, ch: string, next: string): StepResult | null {
  if (ch === "/" && next === "/") {
    scanner.quote = "line";
    return ["  ", 2];
  }
  if (ch === "/" && next === "*") {
    scanner.quote = "block";
    return ["  ", 2];
  }
  if ((ch === "'" || ch === '"') && isStringPosition(scanner)) {
    scanner.quote = ch === "'" ? "single" : "double";
    return [" ", 1];
  }
  return null;
}

function stepCode(scanner: Scanner, ch: string, next: string): StepResult {
  const quoted = stepCodeQuote(scanner, ch, next);
  if (quoted) return quoted;
  if (ch === "`") {
    scanner.stack.push("T");
    return [" ", 1];
  }
  if (ch === "{") {
    scanner.stack.push("{");
    return [ch, 1];
  }
  if (ch === "}") {
    scanner.stack.pop();
    return [ch, 1];
  }
  return [ch, 1];
}

/** One lexer step: [emitted, advance]. Mutates the scanner state. */
function stepBlanker(scanner: Scanner, ch: string, next: string): StepResult {
  if (scanner.quote === "line" || scanner.quote === "block") {
    return stepComment(scanner, ch, next);
  }
  if (scanner.quote === "single" || scanner.quote === "double") {
    return stepQuoted(scanner, ch);
  }
  if (scanner.stack.at(-1) === "T") return stepTemplateText(scanner, ch, next);
  return stepCode(scanner, ch, next);
}

/** Blank out comments and string/template literals, preserving newlines. */
export function blankNonCode(code: string) {
  const scanner = createScanner();
  let out = "";
  let i = 0;
  while (i < code.length) {
    const [emitted, advance] = stepBlanker(scanner, code[i], code[i + 1] ?? "");
    out += emitted;
    noteEmitted(scanner, emitted);
    i += advance;
  }
  return out;
}

const DECLARATION =
  /(?:^|[^\w$.])(?:export\s+)?(?:declare\s+)?(?:abstract\s+)?interface\s+([A-Za-z_$][\w$]*)(?:\s*<[^;{}]*>)?\s*(?:extends\b|[{])/gm;

/** Find interface declarations: [{ name, index }] over blanked code. */
export function findInterfaceDeclarations(code: string) {
  const blanked = blankNonCode(code);
  const found: { name: string; index: number }[] = [];
  for (const match of blanked.matchAll(DECLARATION)) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
    found.push({ name: match[1]!, index: match.index });
  }
  return found;
}

void test("detector catches declarations in their real forms", () => {
  const cases = [
    ["interface Foo { a: string }", "Foo"],
    ["export interface Foo { a: string }", "Foo"],
    ["export interface Foo<T> extends Bar<T> { a: T }", "Foo"],
    ["interface Foo extends Bar, Baz { a: string }", "Foo"],
    ["declare interface Foo { a: string }", "Foo"],
    ["export declare interface Foo { a: string }", "Foo"],
    ["interface Foo extends Bar;", "Foo"],
    ["  interface Nested {\n  a: string;\n}", "Nested"],
    ["function f() { interface Local { a: string } return 1; }", "Local"],
  ];
  for (const [code, name] of cases) {
    assert.equal(findInterfaceDeclarations(code).length, 1, code);
    assert.equal(findInterfaceDeclarations(code)[0].name, name, code);
  }
});

void test("detector scans code inside template interpolations", () => {
  const code =
    // eslint-disable-next-line no-template-curly-in-string -- the snippet under test is data, not a template literal
    "const x = `${(() => { interface NewProps { value: string } return 1; })()}`;";
  const found = findInterfaceDeclarations(code);
  assert.equal(found.length, 1);
  assert.equal(found[0].name, "NewProps");
});

void test("detector ignores the word in comments, strings and property positions", () => {
  const cases = [
    "// interface Foo { a: string }",
    "/* interface Foo { a: string } */",
    'const label = "interface Foo { not a declaration }";',
    "const label = `interface Foo { not a declaration }`;",
    "type T = { interface: string };",
    "type T = { interface?: number };",
    "const x = obj.interface;",
    "type Foo = Bar & { a: string };",
    "export type Props = { onPress: () => void };",
  ];
  for (const code of cases) {
    assert.deepEqual(findInterfaceDeclarations(code), [], code);
  }
});

void test("a JSX-text apostrophe does not hide a declaration on the same line", () => {
  const hidden = "const el = <Text>Don't miss it</Text>; interface Foo { a: string }";
  const found = findInterfaceDeclarations(hidden);
  assert.equal(found.length, 1);
  assert.equal(found[0].name, "Foo");
  const innocent = "const el = <Text>Don't miss it</Text>;";
  assert.deepEqual(findInterfaceDeclarations(innocent), []);
});

void test("detector finds the Tamagui augmentation exception in its real form", () => {
  // The one deliberate interface in the tree (see header) is a
  // `declare module` augmentation; the detector must still see a
  // declaration in that shape, so the snippet mirrors it.
  const code = [
    'declare module "tamagui" {',
    "  interface TamaguiCustomConfig { animations: string }",
    "}",
  ].join("\n");
  const found = findInterfaceDeclarations(code);
  assert.equal(found.length, 1);
  assert.equal(found[0].name, "TamaguiCustomConfig");
});
