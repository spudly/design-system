---
"@spudly/ui": major
---

Remove `ImportReviewPage`, `ImportTextPage`, `ImportUrlPage`, `LandingPage`, and `LegalDocumentPage` (and their props/types, including `ImportReviewProvenanceOption`, `ImportReviewPageProps`, `ImportTextPageProps`, `ImportUrlPageProps`, `LandingPageCta`, `LandingPageFeature`, `LandingPageConsentBanner`, `LandingPageInstallBanner`, `LandingPageProps`, `LegalDocumentSpan`, `LegalDocumentBlock`, `LegalDocumentSection`, `LegalDocumentLink`, and `LegalDocumentPageProps`) from `@spudly/ui` (#1292, #1293, #1294, #1295, #1296): the pages have migrated to their host — the single live copies are in `@eciperay/client` — so hosts must import them from there instead. Breaking removal; no other page or component changes.
