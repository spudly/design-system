/**
 * Shared GitHub-workflow YAML helpers for the workflow contract
 * tests (#1023 fix round).
 *
 * test/androidStorybookWorkflow.test.ts and
 * test/pickerBundleGuard.test.ts each carried an identical copy
 * of the jobBlock slicer below — a jscpd clone family in the
 * stories/tests run — so the slicer lives here once, the same way
 * test/sourceRead.ts (#979) ended the per-file read scaffolding
 * copies. GitHub's job semantics cannot be reproduced by a local
 * runner, so these tests scan workflow YAML as data; this helper
 * only slices that data, it reads no files itself.
 */
import assert from "node:assert/strict";

/** Return the YAML block for job `name` in `workflow` (from its
 * two-space-indented `name:` line up to the next job at the same
 * indent, or EOF). Fails loudly when absent. */
export function jobBlock(workflow: string, name: string): string {
  const start = workflow.indexOf(`\n  ${name}:`);
  assert.notEqual(start, -1, `job "${name}" not found in the workflow`);
  const rest = workflow.slice(start + name.length + 4);
  const next = rest.search(/\n {2}[a-z][a-z-]*:/);
  return next === -1 ? rest : rest.slice(0, next);
}
