---
"@spudly/ui": patch
---

Add `AdminPage`, the admin landing page for Eciperay: you see the Admin title, the shared admin section tab navigation when the host supplies `adminNav`, and each admin section you pass in as a link card showing its label and description, so you can open Tags, Data Quality, and any other admin section from one landing page. When you pass no sections, the page shows a "No admin sections yet." empty state instead of a blank list.
