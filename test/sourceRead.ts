/**
 * Shared source-read helpers for the contract tests (#979).
 *
 * Dozens of test files used to open with the same scaffolding:
 * resolve the repo root from `import.meta.url`, read a source
 * file, and strip its comments before scanning it. Each copy was
 * identical except for the relative climb to the root, which made
 * the headers the single largest jscpd clone family in the suite.
 * The helpers here compute the root from THIS module's location
 * (test/ sits one level below the root), so callers pass only the
 * repo-relative path they want to read.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Read a repo file verbatim, by repo-relative path. */
export function readRepoFile(rel: string): string {
  return readFileSync(join(repoRoot, rel), "utf8");
}

/**
 * Strip block and line comments from source text — the exact
 * transform the per-file `readCode` copies applied, so scans see
 * the same comment-free text they always did.
 */
export function stripComments(source: string): string {
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

/** Read a repo file with its comments stripped, ready to scan. */
export function readCode(rel: string): string {
  return stripComments(readRepoFile(rel));
}

/**
 * The exported object-type block of a source string (#979 final
 * tranche) — the `typeBlock` helper five contract tests each
 * carried verbatim: from `export type <name> = {` through the
 * closing `};`, with the same assertion messages.
 */
export function typeBlock(source: string, name: string): string {
  const start = source.indexOf(`export type ${name} = {`);
  assert.ok(start !== -1, `${name} must be an exported object type`);
  const end = source.indexOf("};", start);
  assert.ok(end > start, `${name} must close`);
  return source.slice(start, end);
}

/** The inner body of a named type block, via the regex form. */
export function typeBlockBody(source: string, name: string): string {
  const match = new RegExp(String.raw`type ${name} = \{([\s\S]*?)\n\};`).exec(source);
  assert.ok(match, `${name} type block found`);
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
  return match[1]!;
}

/**
 * Recursively collect the files under `dir` whose entry name the
 * caller's predicate accepts — the directory walker the source
 * scans each re-declared with its own extension filter.
 */
export function collectFiles(dir: string, accept: (name: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return collectFiles(path, accept);
    return accept(entry.name) ? [path] : [];
  });
}

/**
 * Whether a built-tree entry is skippable in the storybook
 * parity scans (#979 final tranche): an exception, a story
 * file, or a declaration/map artifact — the predicate the
 * parity scans repeated for every directory they walk.
 */
export function isParitySkippable(name: string, exceptions: Set<string>): boolean {
  return (
    exceptions.has(name) ||
    name.endsWith(".stories.js") ||
    name.endsWith(".d.ts") ||
    name.endsWith(".js.map") ||
    name.endsWith(".d.ts.map")
  );
}

/**
 * Semantic props only: no styling-shaped prop, required or
 * optional, may appear in a props block — the assertion the
 * view contract tests each re-declared against their own
 * props type before it moved here.
 */
export function assertNoStylingProps(props: string): void {
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "fontSize",
    "padding",
    "margin",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
}
