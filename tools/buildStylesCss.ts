// Build step for the per-brand styles.css artifacts (#1254, #1260),
// run as the second half of `npm run build` (after tsc): generates the
// Tamagui configuration CSS for each brand theme the package ships,
// minifies it, and asserts each artifact is present and
// non-trivially sized.
//
// Generation runs the Tamagui CLI's `generate-css` against
// tamagui.build.ts at the repo root, once per brand: the default
// entry (tamagui.css.config.ts) builds the Eciperay (Warm Harvest)
// configuration into dist/styles/eciperay.css, and the
// TAMAGUI_CSS_CONFIG override (tamagui.css.emindray.config.ts)
// builds the Emindray (Quiet Dawn) configuration into
// dist/styles/emindray.css. The CLI
// emits pretty-printed CSS; the shipped artifacts are production
// assets, so each ships minified — esbuild's CSS minifier rewrites
// the generated file with no pretty-print whitespace or newlines.
//
// The size assertion is the CI guard: `npm run build` runs in CI
// (and as prepublishOnly), so a generation failure that silently
// produced an empty or truncated artifact fails the build instead of
// publishing. The floor is well under the measured artifacts
// (~11.9 KB minified) and well above any empty or stub output.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath, URL } from "node:url";

import { transform } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const minBytes = 5000;

// On Windows, npx is a .cmd shim, which child_process cannot launch
// by its bare name without a shell; naming the shim explicitly works
// and keeps the arguments literal (the runTests.ts pattern).
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

type StylesArtifact = {
  /** Repo-relative path of the shipped artifact, for logs and errors. */
  label: string;
  /** Absolute path the minified artifact is written to. */
  outPath: string;
  /** Absolute path of the CLI's raw (pretty-printed) output. */
  rawPath: string;
  /** Brand entry tamagui.build.ts should load, or undefined for its default. */
  cssConfig?: string;
};

const artifacts: StylesArtifact[] = [
  {
    label: "dist/styles/eciperay.css",
    outPath: fileURLToPath(new URL("../dist/styles/eciperay.css", import.meta.url)),
    rawPath: fileURLToPath(new URL("../dist/.styles.eciperay.raw.css", import.meta.url)),
  },
  {
    label: "dist/styles/emindray.css",
    outPath: fileURLToPath(new URL("../dist/styles/emindray.css", import.meta.url)),
    rawPath: fileURLToPath(new URL("../dist/.styles.emindray.raw.css", import.meta.url)),
    cssConfig: "./tamagui.css.emindray.config.ts",
  },
];

for (const artifact of artifacts) {
  const env = { ...process.env };
  if (artifact.cssConfig) env.TAMAGUI_CSS_CONFIG = artifact.cssConfig;
  else delete env.TAMAGUI_CSS_CONFIG;
  const result = spawnSync(npx, ["tamagui", "generate-css", "--output", artifact.rawPath], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);

  const raw = readFileSync(artifact.rawPath, "utf8");
  const { code } = await transform(raw, { loader: "css", minify: true });
  // esbuild appends one trailing newline; the shipped artifact is a
  // single minified line, so it comes off.
  const css = code.trimEnd();
  mkdirSync(dirname(artifact.outPath), { recursive: true });
  writeFileSync(artifact.outPath, css);
  rmSync(artifact.rawPath);

  const size = Buffer.byteLength(css);
  if (size < minBytes) {
    throw new Error(
      `${artifact.label} is ${size} bytes, under the ${minBytes}-byte floor — ` +
        "the Tamagui CSS generation likely failed silently (see tamagui.build.ts).",
    );
  }
  console.log(`${artifact.label}: ${size} bytes (minified)`);
}
