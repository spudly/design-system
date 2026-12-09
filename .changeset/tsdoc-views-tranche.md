---
"@spudly/ui": patch
---

Document the remaining views component props with TSDoc (#1037, views tranche): the `email` / `password` / `onEmailChange` / `onPasswordChange` / `loading` / `error` / `onSubmit` props of `EmailPasswordFormProps` in AuthFormSubmit and the `children` prop of `ChunkErrorBoundary` now explain what each prop does and how a consumer uses it, so the `component-props-tsdoc` rule reports no missing descriptions anywhere in src/views. Comment-only change; no behavior or visual change.
