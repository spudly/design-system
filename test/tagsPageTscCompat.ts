/**
 * Shared TagsPage tsc compatibility-case runner.
 *
 * TagsPage.test.ts carries two real-compiler regression cases
 * (handler-return compatibility, #374 / PR #377, and tag
 * eligibility-flag assignability, #375): each writes a snippet
 * importing the page's types to a temp dir and compiles it with
 * the repo's tsc under one shared strict flag set. The two cases
 * each carried a copy of the flag list and of the
 * write / compile / cleanup body; the copies were a jscpd clone
 * family in the stories/tests scan, so the scaffolding lives
 * here once (this file's name does not match the test-file
 * pattern, following test/mealPlanDetailPageRuntime.ts and
 * test/sourceRead.ts); each test keeps only its own snippet and
 * assertions.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const tscCompatArgs = [
  // Files are named on the command line, so the repo tsconfig
  // must not interfere (TS5112 without --ignoreConfig).
  "--ignoreConfig",
  "--noEmit",
  "--strict",
  "--exactOptionalPropertyTypes",
  "--jsx",
  "react-jsx",
  "--module",
  "esnext",
  "--moduleResolution",
  "bundler",
  "--target",
  "es2022",
  "--lib",
  "es2022,dom",
  "--skipLibCheck",
];

/**
 * Compile `snippet` as a standalone case file under a fresh temp
 * dir named with `tmpPrefix` (repo-relative, e.g.
 * "test/.tmp-tags-compat-"), using the shared strict flag set.
 * Throws (failing the calling test) when the snippet does not
 * compile cleanly; the temp dir is always removed.
 */
export function runTagsPageTscCompatCase(tmpPrefix: string, snippet: string): void {
  const tmp = mkdtempSync(join(repoRoot, tmpPrefix));
  try {
    writeFileSync(join(tmp, "case.ts"), snippet);
    execFileSync(
      process.execPath,
      [join(repoRoot, "node_modules/typescript/bin/tsc6"), ...tscCompatArgs, join(tmp, "case.ts")],
      { cwd: tmp, stdio: "pipe" },
    );
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
