---
"@spudly/ui": patch
---

jscpd duplication burn-down tranche 4 (#979): stories/tests duplication drops from 3.41% to 1.94%, and the stories-tests ratchet threshold is lowered from 3.45 to 1.95. Shared test scaffolding (SSR runtime types and loaders, shell test types and banner fixtures, element-tree walkers, meal-form and BigFooter fixtures, WCAG color math, and shared shell/landing banner story fixtures) is extracted into test/ helpers and the shared page fixtures; no component or API changes.
