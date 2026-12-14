/**
 * Coverage ratchet gate for spudly/design-system#1032 (tranche 1).
 *
 * Stephen's rule (2026-12-04):
 * 1. Every non-test module in the package must have unit tests
 *    (colocated `*.test.ts(x)`) — utilities, hooks, helpers and
 *    services included, not just components. Modules with no
 *    executable code (pure type-only or pure re-export modules,
 *    detected here as modules with no runtime export) are exempt:
 *    there is nothing to assert.
 * 2. Every React component module (a `.tsx` module with a runtime
 *    export) must additionally have colocated Storybook stories
 *    (`*.stories.tsx`).
 * 3. Platform-specific modules (a platform-extension sibling,
 *    `Platform.OS` / `Platform.select` branching, or an import of a
 *    platform-extension module) must additionally have a colocated
 *    native test (`*.native.test.ts(x)`), per the decided native
 *    parity model on #1032.
 *
 * This gate is a RATCHET, not a big-bang: `coverageAllowlist.json`
 * records today's gaps exactly. The tests below fail in both
 * directions —
 * - a gap that is NOT on the allowlist fails (new/changed code must
 *   land with its tests and stories), and
 * - an allowlist entry whose gap has been filled fails too (the
 *   entry must be removed in the same change, so the list only
 *   ever shrinks).
 * Backfill tranches burn the allowlist down; when it empties the
 * gate is fully strict. The story half complements
 * storybookParity.test.ts, which pins story titles/exports for the
 * widget/view/page areas; this gate widens presence enforcement to
 * every component module and adds the unit-test and native-test
 * halves.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { stripComments } from "./sourceRead.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = join(root, "src");

type Allowlist = {
  missingUnitTest: string[];
  missingStory: string[];
  missingNativeTest: string[];
};

const allowlist = JSON.parse(
  readFileSync(join(root, "test", "coverageAllowlist.json"), "utf8"),
) as Allowlist;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const PLATFORM_SUFFIX = /\.(native|android|ios|web)$/;

function stemNoExt(path: string): string {
  return path.replace(/\.(ts|tsx)$/, "");
}

function stemNoPlatform(path: string): string {
  return stemNoExt(path).replace(PLATFORM_SUFFIX, "");
}

function existsAny(stem: string, suffixes: string[]): boolean {
  return suffixes.some((suffix) => existsSync(stem + suffix));
}

function hasUnitTest(path: string): boolean {
  return (
    existsAny(stemNoExt(path), [".test.ts", ".test.tsx"]) ||
    existsAny(stemNoPlatform(path), [
      ".test.ts",
      ".test.tsx",
      ".native.test.ts",
      ".native.test.tsx",
    ])
  );
}

function hasStory(path: string): boolean {
  return (
    existsAny(stemNoExt(path), [".stories.tsx", ".stories.ts"]) ||
    existsAny(stemNoPlatform(path), [".stories.tsx", ".stories.ts"])
  );
}

function hasNativeTest(path: string): boolean {
  return (
    existsAny(stemNoExt(path), [".native.test.ts", ".native.test.tsx"]) ||
    existsAny(stemNoPlatform(path), [".native.test.ts", ".native.test.tsx"])
  );
}

const PLATFORM_FILES = [".native.ts", ".native.tsx", ".android.ts", ".android.tsx", ".ios.ts", ".ios.tsx"];

/**
 * Story-scaffolding modules (#1032 tranche 14, the final
 * tranche): these three modules export only hooks, seed data,
 * and story-builder/props factories — no renderable component
 * of their own — and each is exercised through the stories of
 * the pages/views that compose it (the same exemption
 * storybookParity.test.ts already records for them). They
 * carry colocated unit tests like every other module; the
 * story half of the gate does not apply to them. Every other
 * component module is fully strict: the allowlist is empty.
 */
const STORY_SCAFFOLDING = new Set([
  "src/pages/eciperay/mealFormStory.tsx",
  "src/views/eciperay/recipeListStory.tsx",
  "src/views/shared/recipeFormStoryHosts.tsx",
]);

function isPlatformSpecific(path: string, code: string): boolean {
  const noplat = stemNoPlatform(path);
  if (PLATFORM_FILES.some((suffix) => noplat + suffix !== path && existsSync(noplat + suffix))) return true;
  if (code.includes("Platform.OS") || code.includes("Platform.select")) return true;
  for (const match of code.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
    const target = join(dirname(path), match[1]!);
    if (PLATFORM_FILES.some((suffix) => existsSync(target + suffix))) return true;
  }
  return false;
}

function computeGaps(): Allowlist {
  const missingUnitTest: string[] = [];
  const missingStory: string[] = [];
  const missingNativeTest: string[] = [];
  const modules = walk(srcRoot).filter(
    (path) =>
      (path.endsWith(".ts") || path.endsWith(".tsx")) &&
      !path.includes(".test.") &&
      !path.includes(".stories.") &&
      !path.endsWith(".d.ts"),
  );
  for (const path of modules) {
    const code = stripComments(readFileSync(path, "utf8"));
    const hasRuntimeExport =
      /export\s+(async\s+)?(function|const|let|var|class|enum)\b/.test(code) ||
      /export\s+default\s+(?!type\b)/.test(code);
    if (!hasRuntimeExport) continue; // pure type-only / re-export module: nothing to assert
    const rel = relative(root, path);
    if (!hasUnitTest(path)) missingUnitTest.push(rel);
    if (path.endsWith(".tsx") && !STORY_SCAFFOLDING.has(rel) && !hasStory(path)) missingStory.push(rel);
    if (isPlatformSpecific(path, code) && !hasNativeTest(path)) missingNativeTest.push(rel);
  }
  return {
    missingUnitTest: missingUnitTest.sort(),
    missingStory: missingStory.sort(),
    missingNativeTest: missingNativeTest.sort(),
  };
}

function assertRatchet(name: string, current: string[], allowed: string[]): void {
  const allowedSet = new Set(allowed);
  const currentSet = new Set(current);
  const newGaps = current.filter((entry) => !allowedSet.has(entry));
  const stale = allowed.filter((entry) => !currentSet.has(entry));
  assert.deepEqual(
    newGaps,
    [],
    `${name}: new coverage gaps not on the #1032 allowlist (land the test/story with the code, or — for a deliberate tranche-1 exception — add the module to test/coverageAllowlist.json in the same change): ${newGaps.join(", ")}`,
  );
  assert.deepEqual(
    stale,
    [],
    `${name}: allowlist entries whose gap has been filled — remove them from test/coverageAllowlist.json in the same change so the ratchet only shrinks: ${stale.join(", ")}`,
  );
}

test("coverage ratchet: unit tests for every non-test module (#1032)", () => {
  assertRatchet("missingUnitTest", computeGaps().missingUnitTest, allowlist.missingUnitTest);
});

test("coverage ratchet: stories for every component module (#1032)", () => {
  assertRatchet("missingStory", computeGaps().missingStory, allowlist.missingStory);
});

test("coverage ratchet: native tests for platform-specific modules (#1032)", () => {
  assertRatchet("missingNativeTest", computeGaps().missingNativeTest, allowlist.missingNativeTest);
});
