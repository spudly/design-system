// Scope-file handling for the VR driver (issue #114): read the
// scope decision JSON written by scope.ts and restrict the
// driver's capture set to it. A decision that cannot be read or
// understood refuses to guess a capture set. Split out of run.ts
// for the shared max-lines cap.

import { readFileSync } from "node:fs";

import type { VrConfig } from "./deviceMode.js";

type ScopeDecisionFile = {
  mode: string;
  standard?: string[];
  narrow?: string[];
  reasons?: string[];
};

function isStringList(x: unknown): boolean {
  return x === undefined || (Array.isArray(x) && x.every((e) => typeof e === "string"));
}

function isScopeDecisionFile(value: unknown): value is ScopeDecisionFile {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.mode !== "string") return false;
  return isStringList(v.standard) && isStringList(v.narrow) && isStringList(v.reasons);
}

function readScopeFile(config: VrConfig): ScopeDecisionFile {
  try {
    const parsed: unknown = JSON.parse(readFileSync(config.scopeFile, "utf8"));
    if (!isScopeDecisionFile(parsed)) {
      throw new Error("scope decision has an unexpected shape");
    }
    return parsed;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      `FAIL: --scope-file ${config.scopeFile} is not readable JSON (${message}). ` +
        "Refusing to guess a capture set.",
    );
    process.exit(1);
  }
}

function validateScopeMode(scope: ScopeDecisionFile): void {
  if (scope.mode !== "full" && scope.mode !== "scoped") {
    console.error(
      `FAIL: scope file has unknown mode "${scope.mode}". Refusing to guess a capture set.`,
    );
    process.exit(1);
  }
}

function applyScopedStories(config: VrConfig, scope: ScopeDecisionFile): void {
  if (scope.mode !== "scoped") return;
  const list = config.variant === "narrow" ? scope.narrow : scope.standard;
  if (!Array.isArray(list)) {
    console.error(
      "FAIL: scoped decision is missing its story list. Refusing to guess a capture set.",
    );
    process.exit(1);
  }
  config.storyIds = new Set(list);
}

function logScopeDecision(config: VrConfig, scope: ScopeDecisionFile): void {
  const setLabel = config.variant === "narrow" ? "narrow" : "standard";
  const count = config.storyIds
    ? ` — ${config.storyIds.size} stories for the ${setLabel} set`
    : " — full capture set";
  console.log(`VR scope (#114): ${scope.mode}${count}. ${(scope.reasons ?? []).join("; ")}`);
}

export function applyScopeFile(config: VrConfig): void {
  if (!config.scopeFile) return;
  const scope = readScopeFile(config);
  validateScopeMode(scope);
  applyScopedStories(config, scope);
  logScopeDecision(config, scope);
}
