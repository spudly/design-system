// Commit-gate ratio resolution (issue #296): parsing and
// precedence for the pixel-diff gate ratio — the explicit CLI
// value wins, then the DSVR_COMMIT_MAX_RATIO env override, then
// the named default. Split out of commitGate.ts for the shared
// max-lines cap; commitGate.ts re-exports these names.

/** The named gate setting (issue #296): 1% differing pixels. */
export const COMMIT_GATE_MAX_RATIO = 0.01;

export function parseCommitGateRatio(raw: unknown, source: string): number {
  // Number(" ") is 0, so a whitespace-only value would silently
  // zero the gate; reject empty-after-trim strings up front.
  if (typeof raw === "string" && raw.trim() === "") {
    throw new Error(
      `invalid commit-gate ratio from ${source}: ${JSON.stringify(raw)} (expected a finite number in [0, 1])`,
    );
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 1) {
    throw new Error(
      `invalid commit-gate ratio from ${source}: ${JSON.stringify(raw)} (expected a finite number in [0, 1])`,
    );
  }
  return n;
}

// Resolve the effective gate when the caller has an optional CLI
// value: the explicit value wins, then the DSVR_COMMIT_MAX_RATIO
// env override, then the named default. Set-but-invalid values
// throw (see parseCommitGateRatio) rather than silently falling
// back — a typo'd override must never change behavior unnoticed.
export function commitGateRatio(rawCli: string | undefined, source = "--commit-max-ratio"): number {
  if (rawCli) return parseCommitGateRatio(rawCli, source);
  const env = process.env.DSVR_COMMIT_MAX_RATIO;
  return env ? parseCommitGateRatio(env, "DSVR_COMMIT_MAX_RATIO") : COMMIT_GATE_MAX_RATIO;
}

// Resolve the gate from an argv-style list for a flag that takes
// the ratio as its operand (--max-ratio on the CLI,
// --commit-max-ratio on run.ts). An ABSENT flag falls through to
// the env/default resolution; a flag present WITHOUT an operand
// is a malformed command and throws — silently falling back would
// let a typo'd invocation skip changes it meant to stage.
export function gateRatioFromArgs(args: string[], flag: string): number {
  const i = args.indexOf(flag);
  if (i === -1) return commitGateRatio("");
  const raw = args[i + 1];
  if (!raw)
    throw new Error(
      `invalid commit-gate ratio from ${flag}: missing operand (expected a finite number in [0, 1])`,
    );
  return parseCommitGateRatio(raw, flag);
}
