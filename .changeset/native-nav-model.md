---
"@spudly/ui": minor
---

One shared native navigation model (#1181): `NavItemType` gains the Emindray sections — `verses`, `find` (the search section, named to avoid colliding with header search; it renders the search glyph), `review`, and `settings` — each with a DS icon in the shared nav icon map, so both apps' tabs are typed and hosts never supply icons. `AppShellPage`'s `tabBar` contract gains the immersive presentation (`presentation: "immersive"` with `activeTabId: null` and `immersiveContent`): the override surface renders instead of the regular content and the tab bar is suppressed, generalizing `TabbedShellPage`'s override; the drill presentation is unchanged. `TabbedShellPage` is deprecated in favor of `AppShellPage` (retained, not removed). The DS still never imports a navigation library.
