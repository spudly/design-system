---
"@spudly/ui": minor
---

Add an undo snackbar to `MealPlanDetailPage` (#1016): the new optional `undoNotice` prop (a `{ message, actionLabel }` view-model, with optional accessibility labels and a dismiss label defaulting to "Dismiss") makes the page render the design system's internal `Snackbar` at the bottom of the page, and the new `onUndo` / `onDismiss` page callbacks forward to the snackbar's action and dismiss controls. The host keeps the undo state, logic, and auto-dismiss timing — it sets the notice when a reversible edit lands and clears it on undo, dismiss, or timeout — so eciperay #777 / PR #799 can pass the notice instead of importing `Snackbar`. `Snackbar` stays an internal widget with no package-root export and no new exception. A new `UndoNotice` story and contract + SSR tests pin the surface; omitting the notice renders the page exactly as before.
