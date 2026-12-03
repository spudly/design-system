---
"@spudly/ui": patch
---

Fix the sign-in page background and the text-field fill (#971). On web, the auth page background now covers the full viewport at any height — the cream page background no longer ends below the form with the browser's white showing underneath, in light and dark modes — and the page shell paints the page background across the full viewport for every page. Text fields (text, textarea, search, select, number stepper, and the autocomplete field) now render with a fill visibly distinct from the page background — white in light mode, a distinct lighter fill in dark mode — instead of taking the page's own color and reading as transparent.
