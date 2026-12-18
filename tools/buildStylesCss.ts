// Build step for dist/styles.css (#1254), run as the second half of
// `npm run build` (after tsc): generates the Tamagui configuration
// CSS, minifies it, and asserts the artifact is present and
// non-trivially sized.
//
// Generation runs the Tamagui CLI's `generate-css` against
// tamagui.build.ts / tamagui.css.config.ts at the repo root. The CLI
// emits pretty-printed CSS; styles.css is a production asset, so it
// ships minified — esbuild's CSS minifier rewrites the generated
// file with no pretty-print whitespace or newlines.
//
// The size assertion is the CI guard: `npm run build` runs in CI
// (and as prepublishOnly), so a generation failure that silently
// produced an empty or truncated artifact fails the build instead of
// publishing. The floor is well under the measured artifact
// (~11.9 KB minified) and well above any empty or stub output.
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

import { transform } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const rawPath = fileURLToPath(new URL("../dist/.styles.raw.css", import.meta.url));
const outPath = fileURLToPath(new URL("../dist/styles.css", import.meta.url));
const minBytes = 5000;

// On Windows, npx is a .cmd shim, which child_process cannot launch
// by its bare name without a shell; naming the shim explicitly works
// and keeps the arguments literal (the runTests.ts pattern).
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(npx, ["tamagui", "generate-css", "--output", rawPath], {
  cwd: root,
  stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const raw = readFileSync(rawPath, "utf8");
const { code } = await transform(raw, { loader: "css", minify: true });
// esbuild appends one trailing newline; the shipped artifact is a
// single minified line, so it comes off.
const css = code.trimEnd();
writeFileSync(outPath, css);
rmSync(rawPath);

const size = Buffer.byteLength(css);
if (size < minBytes) {
  throw new Error(
    `dist/styles.css is ${size} bytes, under the ${minBytes}-byte floor — ` +
      "the Tamagui CSS generation likely failed silently (see tamagui.build.ts).",
  );
}
console.log(`dist/styles.css: ${size} bytes (minified)`);
