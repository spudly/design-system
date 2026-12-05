---
"@spudly/ui": patch
---

AppShell header mobile fixes (#1066): below a 640px bar width the `AppTopBar` (rendered by `AppShellPage` and `TabbedShellPage`) stays on a single row that never wraps — the brand drops its wordmark when it has a graphic mark, nav items render icon-only (labels remain their accessible names), and the header search collapses to a search-icon trigger that expands the field across the whole bar on tap and collapses back on blur. Desktop rendering is unchanged and hosts pass the same brand/nav/search data. Test at ~390px: the header is one row (logo mark, icon-only nav, search icon), tapping the search icon opens the full-width field over the other header content, and blurring it returns the icon.
