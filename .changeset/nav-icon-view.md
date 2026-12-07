---
"@spudly/ui": patch
---

Add `NavIconView`, exported from the package root (#1093): a react-navigation host renders it inside the library's per-tab `tabBarIcon` slot, passing only the nav item's semantic kind plus the tab bar's size and tint, and the design system selects and renders the same glyph web's top bar renders for that kind — so the native tab bar shows web's icons instead of react-navigation's placeholder glyph (spudly/eciperay#887).
