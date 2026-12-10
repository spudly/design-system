---
"@spudly/ui": major
---

Remove `AdminDataQualityPage` (and its `AdminDataQualityPageProps`, `AdminDataQualityRow`, `AdminDataQualityIssueKind`, `AdminDataQualityWarning`, `AdminDataQualityProvenance`, `AdminDataQualityProvenanceSource`, `AdminDataQualityOperationResult`, and `AdminDataQualityPendingOperation` types and the `adminDataQualityIssueKindLabels` / `adminDataQualityProvenanceOptions` helpers) from `@spudly/ui` (#1159): the page has migrated to its host — the single live copy is in `@eciperay/client` (spudly/eciperay PR #1034) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
