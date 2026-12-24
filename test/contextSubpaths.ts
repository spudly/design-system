/**
 * The per-context subpaths (#1270 tranche 5): every module the
 * deleted contexts barrel carried, as its own subpath mirroring
 * the on-disk src/contexts layout. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const contextSubpaths: [string, string][] = [
  ["./contexts/LoadingScope", "contexts/LoadingScope"],
];
