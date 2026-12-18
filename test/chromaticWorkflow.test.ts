/**
 * Regression test for the Chromatic trigger model (Stephen, 2026-12-17;
 * spudly/design-system#1246, pattern spudly/eciperay#1289).
 *
 * The old model gated snapshot runs behind one-shot `visual-check` /
 * `visual-check-rn` labels, a CI-green gate, and a pixel gate — and
 * carried the #53 workaround for dependabot[bot]'s read-only token
 * failing at label removal. The label model is scrapped:
 *
 * 1. Every PR publishes its Storybook build to Chromatic,
 *    publish-only — the web action runs with `exitOnceUploaded` and
 *    the RN publish step passes `--exit-once-uploaded` — so the run
 *    exits once the build is uploaded instead of waiting on
 *    snapshot results.
 * 2. Snapshot comparison verdicts run only on finalization PRs (head branch
 *    `changeset-release/*` or `release/*`); the publish-only flag is
 *    therefore conditioned on the head branch NOT being one of
 *    those. RN manual `workflow_dispatch` runs also keep the full
 *    flow.
 * 3. No label gates, CI-green gate, pixel gate, or label-consume
 *    steps remain in either workflow, and neither workflow listens
 *    for the `labeled` event.
 *
 * This is a source scan of the workflow YAML: the behavior lives in
 * GitHub's event/token provisioning, which no local runner
 * reproduces, and the invariant is a per-literal property of the
 * workflow source (same rationale as test/glyphLineHeight.test.ts).
 * The scan fails loudly if the steps it looks for cannot be found,
 * rather than passing vacuously.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const workflowsDir = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  ".github",
  "workflows",
);
const web = readFileSync(join(workflowsDir, "chromatic.yml"), "utf8");
const rn = readFileSync(join(workflowsDir, "chromatic-rn.yml"), "utf8");

/** Return the YAML block for the step named `name` in `workflow`
 * (from its `- name:` line up to the next step or end of file).
 * Fails loudly when absent. */
function stepBlock(workflow: string, name: string) {
  const start = workflow.indexOf(`- name: ${name}`);
  assert.notEqual(start, -1, `step "${name}" not found in workflow`);
  const rest = workflow.slice(start + name.length + "- name: ".length);
  const next = rest.indexOf("\n      - name: ");
  return next === -1 ? rest : rest.slice(0, next);
}

void test("neither workflow carries the label model (#1246)", () => {
  for (const [label, workflow] of [
    ["web", web],
    ["rn", rn],
  ] as const) {
    assert.doesNotMatch(workflow, /visual-check/, `${label}: label references remain`);
    assert.doesNotMatch(workflow, /labeled/, `${label}: labeled event remains`);
    assert.doesNotMatch(workflow, /pr-gate/, `${label}: gate step remains`);
    assert.doesNotMatch(workflow, /Consume the/, `${label}: label-consume step remains`);
  }
});

void test("web publish is publish-only except on finalization PRs (#1246)", () => {
  const block = stepBlock(web, "Publish to Chromatic");
  assert.match(
    block,
    /exitOnceUploaded: \$\{\{ !\(startsWith\(github\.event\.pull_request\.head\.ref, 'changeset-release\/'\) \|\| startsWith\(github\.event\.pull_request\.head\.ref, 'release\/'\)\) \}\}/,
    "web publish must exit once uploaded unless the head is a finalization branch",
  );
});

void test("web publish points TurboSnap at the web Storybook root (#1246)", () => {
  const block = stepBlock(web, "Publish to Chromatic");
  assert.match(
    block,
    /storybookBaseDir: apps\/storybook-web/,
    "web publish must set storybookBaseDir so TurboSnap can trace changed files",
  );
  assert.match(
    block,
    /storybookConfigDir: apps\/storybook-web\/\.storybook/,
    "web publish must set storybookConfigDir to the web Storybook's config dir",
  );
});

void test("web job admits every same-repo PR (#1246)", () => {
  assert.match(
    web,
    /if: github\.event\.pull_request\.head\.repo\.full_name == github\.repository/,
    "web job must run for every PR from this repo (fork PRs excluded)",
  );
});

void test("RN publish is publish-only except on finalization PRs (#1246)", () => {
  const block = stepBlock(rn, "Publish RN Storybook to Chromatic");
  assert.match(
    block,
    /HEAD_REF: \$\{\{ github\.event\.pull_request\.head\.ref \}\}/,
    "RN publish step must receive the head ref through an env var (actionlint script-injection rule)",
  );
  assert.match(
    block,
    /\[\[ "\$EVENT_NAME" == "pull_request" && "\$HEAD_REF" != changeset-release\/\* && "\$HEAD_REF" != release\/\* \]\]/,
    "RN publish-only flag must be conditioned on a non-finalization PR head",
  );
  assert.match(
    block,
    /publish_flags\+=\(--exit-once-uploaded\)/,
    "RN publish must add --exit-once-uploaded for regular PRs",
  );
});

void test("RN job admits dispatch runs and every same-repo PR (#1246)", () => {
  assert.match(
    rn,
    /github\.event_name == 'workflow_dispatch' \|\|\s+github\.event\.pull_request\.head\.repo\.full_name == github\.repository/,
    "RN job must admit workflow_dispatch and every PR from this repo",
  );
});
