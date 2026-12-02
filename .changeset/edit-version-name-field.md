---
"@spudly/ui": minor
---

EditVersionPage gains optional `editName` / `onEditNameChange` props: when the host supplies the callback, the page renders an edit-name field labelled as version-history-only, so hosts can collect the name that becomes the new version's changeSummary (eciperay named edits). Hosts that pass neither prop render exactly as before.

