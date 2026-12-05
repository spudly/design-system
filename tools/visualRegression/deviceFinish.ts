// Final device-mode bookkeeping: report the summary, persist it
// into the output dir, and derive the exit code. Split out of
// deviceMode.ts for the shared max-lines cap.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { DeviceSummary, VrConfig } from "./deviceMode.js";

export function finishDeviceRun(config: VrConfig, summary: DeviceSummary): number {
    console.log(JSON.stringify(summary, null, 2));
    // A session with zero captures (a set scoped to no stories,
    // issue #114) never creates outDir through the capture paths —
    // ensure it exists before writing the summary into it.
    mkdirSync(config.outDir, { recursive: true });
    writeFileSync(join(config.outDir, "summary.json"), JSON.stringify(summary, null, 2));

    if (summary.failed.length > 0) return 1;
    if (!config.update && summary.compared === 0 && summary.captured > 0) {
      console.warn(
        "BOOTSTRAP: no baselines existed, so nothing was compared. " +
          "Run with --update (or the workflow's update mode) and commit the baselines.",
      );
    }
    return 0;
}
