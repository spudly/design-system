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
import { readFileSync } from "node:fs";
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

/** Read several repo files, comments stripped, concatenated in order. */
export function readCodeFiles(rels: string[]): string {
  return rels.map((rel) => readCode(rel)).join("");
}
