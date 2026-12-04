/**
 * Regression guard for the picker codegen bundle break (#1023).
 *
 * #1015 routed SelectField's picker access through the picker's
 * compiled ESM entry so Node/web never parse its Flow-typed entry;
 * under Metro that routing bypasses the package's React Native
 * codegen integration, so the RN Storybook bundle failed with
 * "Could not find component config for native component" — and
 * because this repo's heavy Android jobs run only on release PRs,
 * the failure surfaced only at release finalization (#1021).
 *
 * The fix is a platform split (nativePicker.native.ts takes the
 * bare specifier under Metro; nativePicker.ts keeps the compiled
 * entry for Node/web — pinned in SelectField.test.tsx) plus a
 * `bundle-check` job in the Android Storybook workflow that builds
 * the RN JS bundle on ordinary PRs touching the picker surface.
 * This test pins the two halves of that guard that a source scan
 * can hold: the Metro resolver's platform-variant order (without
 * it the `.native` file is dead code in this repo's own bundle)
 * and the bundle-check job's presence and non-release gating.
 * The bundle build itself is exercised by the job, not here —
 * GitHub's job semantics cannot be reproduced by a local runner
 * (same rationale as test/androidStorybookWorkflow.test.ts).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const metroConfig = readFileSync(join(root, "apps", "storybook", "metro.config.js"), "utf8");
const workflow = readFileSync(join(root, ".github", "workflows", "android-storybook.yml"), "utf8");

/** Return the YAML block for job `name` (from its two-space-indented
 * `name:` line up to the next job at the same indent, or EOF). Fails
 * loudly when absent. */
function jobBlock(name: string) {
  const start = workflow.indexOf(`\n  ${name}:`);
  assert.notEqual(start, -1, `job "${name}" not found in android-storybook.yml`);
  const rest = workflow.slice(start + name.length + 4);
  const next = rest.search(/\n {2}[a-z][a-z-]*:/);
  return next === -1 ? rest : rest.slice(0, next);
}

void test("the storybook Metro resolver prefers native variants for relative .js requests (#1023)", () => {
  // The resolver rewrites a relative ".js" request to a source
  // file; if the plain ".ts" candidate were tried first (or the
  // native variants not tried at all), nativePicker.native.ts
  // would never be selected and the bundle would keep resolving
  // the compiled-entry module that breaks codegen.
  const nativeIdx = metroConfig.indexOf('".native.ts"');
  assert.notEqual(nativeIdx, -1, "metro.config.js must try .native.ts sources");
  const plainIdx = metroConfig.indexOf('".ts"', nativeIdx);
  assert.ok(plainIdx > nativeIdx, '".native.ts" must be tried before the plain ".ts" fallback');
  assert.match(metroConfig, /platform !== "web"/, "native variants apply to native platforms only");
});

void test("the bundle-check job builds the RN bundle on ordinary PRs (#1023)", () => {
  const block = jobBlock("bundle-check");
  // The bundling step is the one that failed on the release PR:
  // Metro + codegen over the whole story graph for Android.
  assert.match(block, /expo export:embed/);
  assert.match(block, /--platform android/);
  // The picker/native-access surface is the trigger watchlist; a
  // PR touching none of it skips the build instead of paying for
  // an emulator-class job on every PR.
  assert.match(block, /nativePicker/);
  // NOT release-gated: the whole point is that the bundle builds
  // before the release PR. The heavy jobs' changeset-release
  // condition must not appear in this job's gate.
  const gate = block.slice(0, block.indexOf("runs-on:"));
  assert.doesNotMatch(gate, /changeset-release/, "bundle-check must not be release-PR gated");
  assert.match(gate, /github\.event\.action != 'labeled'/, "label-triggered runs stay sanity-only");
});
