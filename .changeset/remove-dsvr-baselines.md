---
"@spudly/ui": patch
---

Remove the committed DSVR visual-regression baselines (`src/**/__snapshots__/`) as part of removing the hand-rolled DSVR system (#1142). No component, API, or rendered output changes: the baselines were capture artifacts of the removed in-repo pipeline, and Chromatic is now the visual-regression service of record.
