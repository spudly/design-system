---
"@spudly/ui": patch
---

Rework SelectField onto the platform controls (#991). The Tamagui custom overlay — whose touch-adapted bottom sheet rendered the options as unpositioned bare text over the page on touch-capable web — is removed entirely. On web, SelectField now renders a native `<select>` element (with native `<option>` children), styled with the DS field treatment (field fill, input-boundary border, md radius and field text size in the theme sans stack), so the browser's own control positions and paints the options on touch and desktop alike. On native, SelectField renders the platform picker from the new `@react-native-picker/picker` dependency (Android's native spinner dropdown) inside the same field chrome. The component's props are unchanged for host callers; the placeholder is now the empty-value option on both platforms, shown while no value is selected.
