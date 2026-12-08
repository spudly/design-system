---
"@spudly/ui": patch
---

Add an `admin` nav-item type (#1110): `NavItemType` gains `"admin"` and the shared `navItemIconsByType` map resolves it to a new `admin` icon — the Feather shield glyph, added to the icon registry as `AdminIcon`. The one shared map feeds the AppTopBar web nav and the native tab bar surfaces alike, so a host's Admin nav item (`kind: "admin"`) now renders with the shield glyph on every surface instead of label-only. Existing kinds' glyphs are unchanged.
