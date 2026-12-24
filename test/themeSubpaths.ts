/**
 * The per-theme subpaths (#1270 tranche 6): every module the
 * deleted themes barrel carried, as its own subpath mirroring
 * the on-disk src/themes layout. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const themeSubpaths: [string, string][] = [
  ["./themes/base", "themes/base"],
  ["./themes/eciperay", "themes/eciperay"],
  ["./themes/memorize", "themes/memorize"],
  ["./themes/tagColors", "themes/tagColors"],
];
