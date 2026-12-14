---
"@spudly/ui": patch
---

Internal test tooling with no user-visible effect: tranche 12 of the coverage-ratchet backfill (#1032) — the LoadingScope context and ten widget helper modules (VersionToolbar, LabelRow, MediaRowTextContent, RowTextContent, SkeletonOverlayFrame, FieldError, FieldShell, PageFrame, LinkOverlay, and the overlays StepDots) now each have a colocated per-component Storybook story (11 new story files). Their entries are removed from missingStory in test/coverageAllowlist.json, which drops from 84 to 73 entries.
