---
"@spudly/ui": minor
---

Add an optional `badge` field to `TabBarViewTab` (#1310): a host passes a short formatted count (e.g. "3", "99+") as tabBar data and TabBarView renders it on the tab item as the shared Badge pill (accent tone), through the Tabs widget's new button-variant `badge` item field. Tabs without a badge render exactly as before. This is the DS half of the eciperay #1057 host adoption, whose sections-as-data contract is `[{id, type, label, badge?}]`.
