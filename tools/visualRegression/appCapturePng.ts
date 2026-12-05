// PNG pull for app-side capture (issue #137): fetch the frame the
// host app drew, falling back to the internal copy via a rooted
// shell when the external path is unreadable. Split out of
// appCapture.ts for the shared max-lines cap.

import { adb, adbBuffer } from "./device.js";

function isPng(buf: Buffer | null): boolean {
  return (
    buf !== null &&
    buf.length > 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  );
}

/** The fields parsed out of one APPCAP log line, plus derived timings. */
export type AppCaptureMetrics = {
  path: string | undefined;
  internalPath: string | undefined;
  width: number;
  height: number;
  contentHeight: number;
  viewportHeight: number;
  rootHeight: number;
  mode: string | undefined;
  scrollViews: number;
  chainDepth: number;
  appMs: number;
  contentRegion?: number;
  totalMs?: number;
};

export async function pullPng(metrics: AppCaptureMetrics): Promise<Buffer | null> {
  let png = metrics.path
    ? await adbBuffer("exec-out", "cat", metrics.path).catch(() => null)
    : null;
  if (isPng(png)) return png;
  // The external path was unreadable (scoped-storage shells):
  // root the emulator shell and read the internal copy instead.
  await adb("root").catch(() => null);
  await adb("wait-for-device").catch(() => null);
  png = await adbBuffer("exec-out", "cat", metrics.internalPath).catch(() => null);
  return isPng(png) ? png : null;
}

