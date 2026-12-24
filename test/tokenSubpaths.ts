/**
 * The per-token subpaths (#1270 tranche 7): every module the
 * deleted tokens barrel carried, as its own subpath mirroring
 * the on-disk src/tokens layout. The aggregate `tokens` object
 * and its `Tokens` type, which the barrel itself defined, move
 * to their own module (src/tokens/tokens.ts) so they ship on
 * the `./tokens/tokens` subpath. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const tokenSubpaths: [string, string][] = [
  ["./tokens/colors", "tokens/colors"],
  ["./tokens/radii", "tokens/radii"],
  ["./tokens/shadows", "tokens/shadows"],
  ["./tokens/spacing", "tokens/spacing"],
  ["./tokens/tokens", "tokens/tokens"],
  ["./tokens/typography", "tokens/typography"],
];
