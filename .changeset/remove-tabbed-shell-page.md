"@spudly/ui": major
---

Remove `TabbedShellPage` (and its `TabbedShellPageProps`, `TabbedShellPageTab`, `TabbedShellPageTabType`, `TabbedShellPageLinkTab`, `TabbedShellPageConsentBanner`, and `TabbedShellPageInstallBanner` types) from `@spudly/ui` (#1193): the page has migrated to its host — the single live copy is in `@emindray/client` (spudly/memorize PR #194) — so hosts must import it from there instead. Breaking removal; no other page or component changes.
