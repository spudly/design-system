/**
 * The per-voice subpaths (#1270 tranche 8): every module the
 * deleted voice barrel carried, as its own subpath mirroring
 * the on-disk src/voice layout. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const voiceSubpaths: [string, string][] = [["./voice/Voice", "voice/Voice"]];
