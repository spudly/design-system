// Device mode for the visual-regression driver (run.ts): boots the
// Storybook host app on an emulator/device, walks the capture
// scope, captures each in-scope story, and compares against
// baselines (or writes them, in update mode). Captures are
// app-drawn full-content frames (appCapture.ts, issue #137)
// unless --no-app-capture selects the legacy screencap path.
// Split out of run.ts so the driver stays under the file-length
// cap — the driver passes its CONFIG and scope helpers in.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { AppCaptureMetrics } from "./appCapture.js";
import { captureStoryFrame } from "./deviceFrame.js";
import { finishDeviceRun } from "./deviceFinish.js";
import { prepareCaptureSet } from "./devicePrepare.js";
import { resolveBaselinePath } from "./baselinesLayout.js";
import { updateBaselineThroughGate } from "./commitGate.js";
import { comparePair } from "./compare.js";
import {
  adb,
  captureFailureEvidence,
  launchAndReadStoryIndex,
  sleep,
  waitForLog,
} from "./device.js";

/** The driver's CONFIG (built in run.ts) as the modes consume it. */
export type VrConfig = {
  packageName: string;
  scheme: string;
  themes: string[];
  storyFilter: string;
  scopeFile: string;
  storyIds: Set<string> | null;
  appCapture: boolean;
  appCaptureTimeoutMs: number;
  variant: string;
  baselinesDir: string;
  baselinesLayout: string;
  outDir: string;
  update: boolean;
  fromDir: string;
  threshold: number;
  maxRatio: number;
  commitMaxRatio: number;
  readyTimeoutMs: number;
  indexTimeoutMs: number;
  settleMs: number;
};

/** The run summary deviceMode accumulates and writes to summary.json. */
export type DeviceSummary = {
  captured: number;
  compared: number;
  updated: number;
  skipped: number;
  noBaseline: number;
  failed: string[];
  appCapture?: (AppCaptureMetrics & { story: string })[];
  crop?: { story: string; rawHeight: number; height: number; removedRows: number }[];
};

export async function deviceMode(
  config: VrConfig,
  inActiveScope: (storyId: string, theme: string) => boolean,
  baselineFileName: (storyId: string) => string,
): Promise<number> {
  await adb("wait-for-device");
  const pkg = config.packageName;

  // Fresh app start; the app writes its story index at boot. The
  // launch gets one relaunch when the index never arrives (issue
  // #352 — see launchAndReadStoryIndex in device.ts).
  let stories = await launchAndReadStoryIndex(config);
  if (!stories) {
    console.error("FAIL: app did not report its story index (DSVR INDEX_END) in time");
    await captureFailureEvidence(pkg, config.outDir);
    return 1;
  }
  if (stories.length === 0) {
    console.error("FAIL: story index was empty");
    return 1;
  }
  stories = prepareCaptureSet(config, stories, inActiveScope);
  const summary: DeviceSummary = { captured: 0, compared: 0, updated: 0, skipped: 0, noBaseline: 0, failed: [] };
  let nonce = 0;

  for (const theme of config.themes) {
    for (const story of stories) {
      if (!inActiveScope(story.id, theme)) continue;
      nonce++;
      const storyStartMs = Date.now();
      const appParam = config.appCapture ? "&appcapture=1" : "";
      const url = `${config.scheme}://capture/${story.id}?theme=${encodeURIComponent(theme)}&nonce=${nonce}${appParam}`;
      try {
        // The URL must be single-quoted: `adb shell` re-parses its
        // arguments through the DEVICE shell, where the URL's `&`
        // would otherwise split the command (PR #87, fifth CI run —
        // the intent arrived truncated and the package name was
        // executed as a command). Story ids/themes/nonces contain no
        // single quotes, so the quoting is safe.
        await adb(
          "shell",
          "am",
          "start",
          "-a",
          "android.intent.action.VIEW",
          "-d",
          `'${url}'`,
          pkg,
        );
      } catch (error) {
        summary.failed.push(`${theme}/${story.id}: deep link failed: ${error.message}`);
        console.error(`FAIL ${theme}/${story.id}: deep link failed: ${error.message}`);
        continue;
      }
      const ready = await waitForLog(`DSVR READY ${nonce} `, config.readyTimeoutMs);
      if (!ready) {
        summary.failed.push(`${theme}/${story.id}: READY timeout`);
        console.error(`FAIL ${theme}/${story.id}: READY timeout`);
        continue;
      }
      await sleep(config.settleMs);
      const png = await captureStoryFrame(config, summary, { theme, story, nonce, storyStartMs });
      if (!png) continue;
      const rel = join(theme, baselineFileName(story.id));
      const actualPath = join(config.outDir, "actual", rel);
      mkdirSync(dirname(actualPath), { recursive: true });
      writeFileSync(actualPath, png);
      summary.captured++;

      // The committed baseline's path: the colocated path in
      // repo layout (issue #530), the canonical tree join in
      // tree layout; an unresolvable story falls back to the
      // tree join, which simply does not exist ("no baseline").
      // Exception: a repo-layout UPDATE must never fall back —
      // the tree join points outside src/**/__snapshots__, so
      // the write would land where materialize/publish never
      // look and still count as updated. Fail it instead.
      const resolvedPath = resolveBaselinePath(config, story.id, theme);
      if (!resolvedPath && config.update && config.baselinesLayout === "repo") {
        summary.failed.push(
          `${theme}/${story.id}: no committed baseline path resolves in repo layout — refusing an update outside src/**/__snapshots__`,
        );
        console.error(`FAIL ${theme}/${story.id}: unresolved baseline path (repo-layout update)`);
        continue;
      }
      const baselinePath = resolvedPath ?? join(config.baselinesDir, rel);
      if (config.update) {
        // Pixel-diff commit gate (issue #296) — see commitGate.ts:
        // sub-gate captures keep their baseline; new ones write.
        updateBaselineThroughGate(baselinePath, actualPath, config, summary);
        continue;
      }
      if (!existsSync(baselinePath)) {
        summary.noBaseline++;
        console.warn(`WARN ${rel}: no baseline yet (bootstrap)`);
        continue;
      }
      summary.compared++;
      const r = comparePair(config, baselinePath, actualPath, join(config.outDir, "diff", rel));
      if (r.sizeMismatch) {
        console.error(
          `SIZE ${rel}: baseline is ${r.baselineSize}, capture is ${r.actualSize} — counted as a full diff`,
        );
      }
      if (!r.ok) {
        summary.failed.push(
          `${rel}: ${(r.ratio * 100).toFixed(3)}% pixels differ (${r.diffCount}/${r.total})`,
        );
        console.error(`FAIL ${rel}: ${(r.ratio * 100).toFixed(3)}% pixels differ`);
      }
    }
  }

  return finishDeviceRun(config, summary);
}
