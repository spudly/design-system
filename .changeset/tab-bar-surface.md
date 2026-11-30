---
"@spudly/ui": minor
---

AppShellPage gains a `tabBar` data prop (#933): while present, the shell renders the DS bottom tab bar itself after the content slot — tabs cross as identity data only (id + label, the active id, and a selection callback), the bar picks each tab's glyph from the shared #880 tab-icon map (an unknown id renders label-only) and inks the active tab from the theme, so react-navigation hosts can hide the library's own tab bar and render their navigator inside the shell instead of shipping a label-only bar with host hard-coded tints. No new package export: the tab bar view stays internal, exactly like the #879 banner views. Verify after adopting: passing `tabBar` with the app tab set shows the glyph tab bar at the shell's bottom edge with the active tab selected; omitting it renders the shell exactly as before.
