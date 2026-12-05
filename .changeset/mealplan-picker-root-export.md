---
"@spudly/ui": patch
---

Export `MealPlanPickerPanel` and `MealPlanMoveTrigger` (plus the `MealPlanPickerPanelProps`, `MealPlanPickerOption`, and `MealPlanMoveTriggerProps` types) from the package root (#1054), so hosts can import the meal-plan entry/move picker from `@spudly/ui` directly instead of reaching the internal widgets barrel.
