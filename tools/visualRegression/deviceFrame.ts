// One story's frame capture for device mode: the app-drawn
// full-content frame by default (issue #137 — the app draws the
// story's whole page, below the fold included, via the
// dsvr-capture native module; see appCapture.ts).
// --no-app-capture keeps the legacy path: one screencap of the
// display surface, first viewport only. Returns the PNG, or null
// after recording the failure on the summary. Split out of
// deviceMode.ts for the shared max-lines cap.

import { pullAppCapture, type AppCaptureSummary } from "./appCapture.js";
import { adbBuffer } from "./device.js";

export async function captureStoryFrame(
  config: { appCapture: boolean; appCaptureTimeoutMs: number },
  summary: AppCaptureSummary,
  target: { theme: string; story: { id: string }; nonce: number; storyStartMs: number },
): Promise<Buffer | null> {
  const { theme, story, nonce, storyStartMs } = target;
  if (config.appCapture) {
    const pulled = await pullAppCapture(config, summary, { theme, story, nonce, storyStartMs });
    return pulled.error ? null : (pulled.png ?? null);
  }
  return adbBuffer("exec-out", "screencap", "-p").catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    summary.failed.push(`${theme}/${story.id}: screencap failed: ${message}`);
    console.error(`FAIL ${theme}/${story.id}: screencap failed: ${message}`);
    return null;
  });
}
