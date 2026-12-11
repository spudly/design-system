---
"@spudly/ui": patch
---

Fix `AdminUsersPage` outcome toasts never auto-dismissing (#1185): the toggle and delete outcome toasts rendered the presentational `Toast` card directly, bypassing `ToastProvider`'s 4s duration, so a toast stayed on screen until the next operation. The page now runs an auto-dismiss timer — the same 4000ms the provider uses — that clears both toast states when it expires (a new toast restarts the timer), matching the Snackbar's owner-runs-the-timer pattern. The delete controller exposes a stable `clearDeleteToast` for the timer.
