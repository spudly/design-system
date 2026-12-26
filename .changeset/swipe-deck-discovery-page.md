---
"@spudly/ui": major
---

Add `DiscoveryDeckPage` (and `DiscoveryDeckToggle`, with the `DiscoveryDeckPageProps`, `DiscoveryDeckItem`, `DiscoveryDeckLabels`, and `DiscoveryDeckToggleProps` types) at the new `@spudly/ui/pages/eciperay/DiscoveryDeckPage` subpath (#1312): the discovery swipe deck's page, extracted from the eciperay host for eciperay#794. The page is presentation only — the current card crosses as data (rendered through `DiscoveryCard`), all copy crosses as host-supplied labels, and Save / Not interested / Skip / View / Close / Retry cross as bare intent callbacks; the host keeps the feed, the deck queue, dwell timing, and the interest/disinterest signal semantics, which never enter the DS. States cover the current card (with swipe-up = skip), loading, load-error with retry, and the exhausted-deck empty state.
