---
"@spudly/ui": minor
---

Add a shared admin section navigation to `TagsPage` and `AdminDataQualityPage` (#1018): both admin pages previously carried no navigation, so neither was reachable from the other. Each page accepts an optional `adminNav` prop — one host-supplied data object in the `BigFooterData` pattern (`AdminSectionNavData`, exported from the pages barrel) naming the admin sections (Tags, Data Quality) as link items with real hrefs plus the page's own section as `current`. When supplied, the page renders the shared nav under its title through the Tabs link variant: real anchors, with the current section marked `aria-current="page"` on web (selected on native) and the active tab treatment. Hosts that pass no `adminNav` render exactly as before.
