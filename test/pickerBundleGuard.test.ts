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
 *
 * Two halves are pinned here:
 *
 * - The Metro resolver's platform-variant order is exercised
 *   BEHAVIORALLY against the real files on disk: the resolver
 *   factory lives in apps/storybook/metroResolver.js (split out of
 *   metro.config.js for exactly this) and this test calls it the
 *   way Metro does. The first version of this guard instead read
 *   metro.config.js source and pinned its spelling — a
 *   no-source-reads-in-tests violation (#733/#772), the same
 *   conversion PR #1015's fix round made for its enumeration
 *   guard.
 * - The bundle-check job's presence and non-release gating stay a
 *   scan of the workflow YAML: GitHub's job semantics cannot be
 *   reproduced by a local runner (same rationale as
 *   test/androidStorybookWorkflow.test.ts). The bundle build
 *   itself is exercised by the job, not here.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { readRepoFile } from "./sourceRead.js";
import { jobBlock } from "./workflowYaml.js";

type Resolution = { type: string; filePath: string };
type ResolveContext = {
  originModulePath: string;
  resolveRequest: (context: ResolveContext, moduleName: string, platform?: string) => Resolution;
};
type ResolveRequest = (
  context: ResolveContext,
  moduleName: string,
  platform?: string,
) => Resolution;

const { createResolveRequest } = createRequire(import.meta.url)(
  "../apps/storybook/metroResolver.js",
) as {
  createResolveRequest: (options: {
    resolveRequest?: ResolveRequest;
    srcRoot: string;
    appOriginModule: string;
  }) => ResolveRequest;
};

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = join(repoRoot, "src");
const appOriginModule = join(repoRoot, "apps", "storybook", "Storybook.tsx");
const selectFieldPath = join(srcRoot, "widgets", "form", "SelectField.tsx");

/** Run the storybook resolver the way Metro would, with a fallback
 * resolver that records the request it was handed and returns a
 * sentinel — so a test can tell a rewritten source file apart from
 * a fall-through. */
function resolveFrom(originModulePath: string, moduleName: string, platform?: string) {
  const handed: { context?: ResolveContext; moduleName?: string } = {};
  const fallback: ResolveRequest = (context, name) => {
    handed.context = context;
    handed.moduleName = name;
    return { type: "sourceFile", filePath: "<fallback>" };
  };
  const resolve = createResolveRequest({ srcRoot, appOriginModule });
  const result = resolve({ originModulePath, resolveRequest: fallback }, moduleName, platform);
  return { result, handed };
}

void test("the storybook Metro resolver prefers the .native variant on native platforms (#1023)", () => {
  // Without this order nativePicker.native.ts is dead code in this
  // repo's own bundle: the plain rewrite would always land on
  // nativePicker.ts and keep resolving the compiled-entry module
  // that breaks codegen.
  for (const platform of ["android", "ios"]) {
    const { result } = resolveFrom(selectFieldPath, "./nativePicker.js", platform);
    assert.equal(result.filePath, join(srcRoot, "widgets", "form", "nativePicker.native.ts"));
  }
});

void test("the storybook Metro resolver keeps the plain module on web (#1023)", () => {
  const { result } = resolveFrom(selectFieldPath, "./nativePicker.js", "web");
  assert.equal(result.filePath, join(srcRoot, "widgets", "form", "nativePicker.ts"));
});

void test("the storybook Metro resolver falls back to the plain source when no variant exists (#1023)", () => {
  const { result } = resolveFrom(selectFieldPath, "./FieldError.js", "android");
  assert.equal(result.filePath, join(srcRoot, "widgets", "form", "FieldError.tsx"));
});

void test("the storybook Metro resolver binds bare imports from src/ to the app origin (#1023)", () => {
  const { result, handed } = resolveFrom(selectFieldPath, "tamagui", "android");
  assert.equal(result.filePath, "<fallback>", "bare imports fall through to the inner resolver");
  assert.equal(
    handed.context?.originModulePath,
    appOriginModule,
    "src/ imports resolve as if they originated in the storybook app (one node_modules tree)",
  );
  assert.equal(handed.moduleName, "tamagui");
});

void test("the bundle-check job builds the RN bundle on ordinary PRs (#1023)", () => {
  const workflow = readRepoFile(".github/workflows/android-storybook.yml");
  const block = jobBlock(workflow, "bundle-check");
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
