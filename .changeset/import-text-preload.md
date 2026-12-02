---
"@spudly/ui": minor
---

ImportTextPage gains an optional `initialText` prop (#956, for eciperay #749 share-target routing). The host passes the text a share landed with — e.g. a recipe shared into the app as plain text — and the page's paste field opens holding it, with the Import button live; the user can edit the text before submitting, and the submit contract is unchanged (`onSubmit(text)`, still disabled on blank or whitespace-only text). The prop is a seed, not a controlled value: it fills the page's local textarea state at mount, and the page's documented local-state exception is otherwise unchanged. Omit `initialText` and the page renders exactly as before, with the usual empty field. Verify after adopting: rendering the page with `initialText` supplied shows that text in the "Recipe text" field with Import enabled; rendering without it shows the empty field with Import disabled.
