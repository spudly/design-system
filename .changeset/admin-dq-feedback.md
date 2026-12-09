---
"@spudly/ui": patch
---

AdminDataQualityPage row actions now show feedback while they run and when they finish (#1112): the running action's button shows its in-flight label ("Generating…", "Linking…", "Saving…", "Rewording…", "Making public…") and is disabled, the row's other actions are disabled so operations never stack on one row, and a successful operation renders a dismissible success alert naming it, following the existing failure alert's pattern. Failure behavior is unchanged.
