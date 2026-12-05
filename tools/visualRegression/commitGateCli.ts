#!/usr/bin/env -S npx tsx
// CLI surface for the pixel-diff commit gate (issue #296); the
// library lives in commitGate.ts. Used by ci/capture-compare.sh
// to build the staged baseline set for the PR auto-commit flow:
//   npx tsx commitGateCli.ts --baselines <dir> --captures <dir>[,<dir>...]
//                          --out <stagedDir> [--summary <jsonPath>]
//                          [--threshold 16] [--max-ratio <ratio>]
//   npx tsx commitGateCli.ts --print-gate   (prints the effective ratio)
// Exit code: 0 = staged set built (or gate printed); 1 = bad
// input, an invalid ratio override, or an undecodable PNG.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { resolveBaselinesDir } from "./baselinesLayout.js";
import { gateRatioFromArgs, parseCommitGateRatio, stageGatedBaselines } from "./commitGate.js";

function argValue(args: string[], name: string, fallback: string): string | undefined {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
}

type StageArgs = {
  baselinesDir: string;
  outDir: string;
  capturesDirs: string[];
  colorThreshold: number;
  strictMaxRatioRaw: string;
  summaryPath: string;
};

function parseStageArgs(args: string[]): StageArgs | null {
  const parsed = {
    baselinesDir: argValue(args, "--baselines", ""),
    outDir: argValue(args, "--out", ""),
    capturesDirs: argValue(args, "--captures", "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    colorThreshold: Number(argValue(args, "--threshold", "16")),
    strictMaxRatioRaw: argValue(args, "--strict-max-ratio", "0.001"),
    summaryPath: argValue(args, "--summary", ""),
  };
  return parsed.baselinesDir && parsed.outDir && parsed.capturesDirs.length > 0 ? parsed : null;
}

function runCli(): number {
  const args = process.argv.slice(2);
  if (args.includes("--print-gate")) {
    console.log(String(gateRatioFromArgs(args, "--max-ratio")));
    return 0;
  }
  const parsed = parseStageArgs(args);
  if (!parsed) {
    console.error(
      "commit-gate FAIL (issue #296): --baselines <dir>, --captures <dir>[,<dir>...] and --out <dir> are required.",
    );
    return 1;
  }
  const gateRatio = gateRatioFromArgs(args, "--max-ratio");
  const strictMaxRatio = parseCommitGateRatio(parsed.strictMaxRatioRaw, "--strict-max-ratio");
  const summary = stageGatedBaselines({
    ...parsed,
    // --baselines may name a repo root (the committed colocated
    // layout, issue #530) or a canonical tree; staging works on
    // the tree either way.
    baselinesDir: resolveBaselinesDir(parsed.baselinesDir),
    gateRatio,
    strictMaxRatio,
    log: (line) => {
      console.log(line);
    },
  });
  if (parsed.summaryPath) writeFileSync(parsed.summaryPath, JSON.stringify(summary, null, 2));
  return 0;
}

function main(): number {
  try {
    return runCli();
  } catch (error) {
    console.error(`commit-gate FAIL (issue #296): ${error.message}`);
    return 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(main());
