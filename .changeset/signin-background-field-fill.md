---
"@spudly/ui": patch
---

Fix the sign-in page background and the text-field fill (#971). On web, the auth page background now sits on the page's body element, so it covers the full viewport at any height — the cream page background no longer ends below the form with the browser's white showing underneath, in light and dark modes. Text fields (text, textarea, search, select, number stepper, and the autocomplete field) now render with a fill visibly distinct from the page background — white in light mode, a distinct lighter fill in dark mode — instead of taking the page's own color and reading as transparent.
