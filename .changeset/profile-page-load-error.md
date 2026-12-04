---
"@spudly/ui": minor
---

Add a load-error state to `ProfilePage` (#987): the new `errorMessage` prop (string or null — null/absent renders no error state) and the `onRetry` callback give the page the profile load's failure, so the eciperay host passes only the error message and its retry callback and drops its own Tamagui error composition (eciperay#812). A non-empty message renders the established page-level error pattern — an error `Alert` carrying the message, with a Retry action reporting `onRetry` when supplied — in place of every section view, while the static chrome (title, Legal links, Sign Out) renders as usual, as in the `loading` state. A new `LoadError` story pins the state.
