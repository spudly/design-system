#!/usr/bin/env -S npx tsx
// Baseline layout bridge (issue #530, PR 3 of 3). Committed
// baselines live colocated beside their story files
// (src/**/__snapshots__/, resolved by baselineResolver.ts),
// while the capture pipeline's intermediate sets — fresh
// captures, the commit gate's staged set, the workflow
// artifacts — keep the canonical tree layout
// (<theme>/<storyId>.png). This module converts between them:
// materialize (committed baselines -> a canonical tree: the
// compare / commit-gate / guard / verify inputs), publish (a
// canonical tree -> the colocated paths, mirroring — a committed
// baseline absent from the tree is deleted; the write-back the
// workflow's commit jobs run), and resolveBaselinesDir (accept
// either layout for a --baselines argument, hand back a tree).
// Runnable as a CLI (ci/capture-compare.sh, the commit jobs):
//   npx tsx baselinesLayout.ts materialize --out <treeDir>
//   npx tsx baselinesLayout.ts publish --from <treeDir>
// [--repo-root <dir> overrides the repo root (default: this
// file's repo).]

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { baselineRelPath, listCommittedBaselines, type CommittedBaseline, type StoryIndex } from "./baselineResolver.js";

const TOOL_DIR = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = join(TOOL_DIR, "..", "..");

// A --baselines argument names either a repo root (the committed
// colocated layout) or a canonical tree dir (an intermediate
// set). The repo root is the one with src/ and this tooling in
// it; anything else is treated as a tree.
export function baselinesLayoutOf(dir: string): "repo" | "tree" {
  return existsSync(join(dir, "src")) && existsSync(join(dir, "tools", "visualRegression"))
    ? "repo"
    : "tree";
}

function orphanError(orphans: string[]): Error {
  return new Error(`committed baseline(s) the story index cannot place: ${orphans.join(", ")}`);
}

// Copy the committed (colocated) baselines into a canonical
// tree at outDir. Returns the baseline count. Throws on orphans:
// staging or comparing against a set that silently dropped a
// baseline would understate the committed set.
export function materializeBaselines(repoRoot: string, outDir: string): number {
  const { baselines, orphans } = listCommittedBaselines(repoRoot);
  if (orphans.length > 0) throw orphanError(orphans);
  for (const b of baselines) {
    const dest = join(outDir, b.theme, `${b.storyId}${b.narrow ? "-narrow" : ""}.png`);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(repoRoot, b.relPath), dest);
  }
  return baselines.length;
}

function listTreePngs(dir: string, prefix = ""): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const rel = prefix ? `${prefix}/${entry}` : entry;
    if (statSync(join(dir, entry)).isDirectory()) out.push(...listTreePngs(join(dir, entry), rel));
    else if (entry.endsWith(".png")) out.push(rel);
  }
  return out;
}

// Parse a canonical tree path (<theme>/<storyId>[-narrow].png).
function parseTreeRel(rel: string): { theme: string; storyId: string; narrow: boolean } | null {
  const slash = rel.indexOf("/");
  if (slash === -1) return null;
  const theme = rel.slice(0, slash);
  let base = rel.slice(slash + 1);
  if (!base.endsWith(".png")) return null;
  base = base.slice(0, -".png".length);
  const narrow = base.endsWith("-narrow");
  const storyId = narrow ? base.slice(0, -"-narrow".length) : base;
  return storyId ? { theme, storyId, narrow } : null;
}

// Write a canonical tree back to the colocated committed paths,
// mirroring: a committed baseline whose canonical name is not in
// the tree is deleted (a retired story's baseline leaves with
// its staged set, exactly as the old rsync --delete behaved).
// Returns { published, deleted }.
function resolveTreeBaselineRelPath(index: StoryIndex, rel: string): string | null {
  const parsed = parseTreeRel(rel);
  if (!parsed) return null;
  // A standard story id may itself end in "-narrow" (an export
  // slug ending in "narrow", e.g.
  // mealshubpage--plans-tab-long-list-narrow), which parseTreeRel
  // cannot tell apart from the narrow variant of the stripped
  // id. Resolve against the story index: the full id as a
  // standard story first, then the stripped id's narrow variant.
  const fullId = parsed.narrow ? `${parsed.storyId}-narrow` : parsed.storyId;
  const relPath = baselineRelPath(index, fullId, parsed.theme, false);
  return relPath ?? (parsed.narrow ? baselineRelPath(index, parsed.storyId, parsed.theme, true) : null);
}

function publishTreePngs(
  repoRoot: string,
  treeDir: string,
  index: StoryIndex,
  treePngs: string[],
): Set<string> {
  const kept = new Set<string>();
  for (const rel of treePngs) {
    const relPath = resolveTreeBaselineRelPath(index, rel);
    if (!relPath) {
      throw new Error(
        `staged baseline ${rel} does not resolve to a story in the index — refusing to publish`,
      );
    }
    const dest = join(repoRoot, relPath);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(treeDir, rel), dest);
    kept.add(rel);
  }
  return kept;
}

function deleteStaleBaselines(repoRoot: string, baselines: CommittedBaseline[], kept: Set<string>): number {
  const stale = baselines.filter((b) => !kept.has(`${b.theme}/${b.storyId}${b.narrow ? "-narrow" : ""}.png`));
  for (const b of stale) rmSync(join(repoRoot, b.relPath));
  return stale.length;
}

export function publishBaselines(
  repoRoot: string,
  treeDir: string,
): { published: number; deleted: number } {
  const { index, baselines, orphans } = listCommittedBaselines(repoRoot);
  if (orphans.length > 0) throw orphanError(orphans);
  const treePngs = listTreePngs(treeDir);
  if (treePngs.length === 0) {
    throw new Error(
      `no baselines found under ${treeDir} — refusing to publish (an empty tree would delete every committed baseline)`,
    );
  }
  const kept = publishTreePngs(repoRoot, treeDir, index, treePngs);
  const deleted = deleteStaleBaselines(repoRoot, baselines, kept);
  return { published: kept.size, deleted };
}

// Hand back a canonical tree dir for a --baselines argument of
// either layout (see baselinesLayoutOf): a tree passes through;
// a repo root materializes into a fresh temp dir.
export function resolveBaselinesDir(dir: string): string {
  if (baselinesLayoutOf(dir) === "tree") return dir;
  const out = mkdtempSync(join(tmpdir(), "dsvr-baselines-tree-"));
  materializeBaselines(dir, out);
  return out;
}

export { resolveBaselinePath, type BaselinePathConfig } from "./baselinePath.js";

// --- CLI ---------------------------------------------------------------

function main(argv: string[]): number {
  const value = (name: string, fallback: string): string | undefined => {
    const i = argv.indexOf(name);
    return i === -1 ? fallback : argv[i + 1];
  };
  const repoRoot = value("--repo-root", DEFAULT_REPO_ROOT);
  const [command] = argv;
  try {
    if (command === "materialize") {
      const out = value("--out", "");
      if (!out) throw new Error("materialize requires --out <treeDir>");
      const n = materializeBaselines(repoRoot, out);
      console.log(`materialized ${n} committed baseline(s) into ${out}`);
      return 0;
    }
    if (command === "publish") {
      const from = value("--from", "");
      if (!from) throw new Error("publish requires --from <treeDir>");
      const { published, deleted } = publishBaselines(repoRoot, from);
      console.log(`published ${published} baseline(s) from ${from}; deleted ${deleted} stale`);
      return 0;
    }
    throw new Error("usage: baselinesLayout.ts materialize --out <dir> | publish --from <dir>");
  } catch (error) {
    console.error(`baselines-layout FAIL (issue #530): ${error.message}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
