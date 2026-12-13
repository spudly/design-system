---
"@spudly/ui": major
---

Remove `AppShellPage` (and its `AppShellPageProps`, `AppShellPageNavItem`, `AppShellPageNavItemKind`, `AppShellPageAction`, `AppShellPageSearch`, `AppShellPageContextualHeader`, `AppShellPageConsentBanner`, `AppShellPageInstallBanner`, `AppShellPageTabBar`, `AppShellPageTabBarTab`, `AppShellPageTabBarPresentation`, `AppShellPageTabBarTabType`, and `AppShellPageFeedbackBubble` types) from `@spudly/ui` (#1162): the page has migrated to its host — the single live copy is in `@eciperay/client` — so hosts must import it from there instead. Breaking removal; no other page or component changes.
