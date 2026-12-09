---
"@spudly/ui": patch
---

Fix cook mode wasting its vertical space (#1124): `StepOverlay` now pins the step navigation (progress dots + Prev/Next, the pages' `children`) to the bottom of the overlay, outside the scroll flow, instead of rendering it inside the scroll column directly under the body text. The nav sits at the bottom edge at a consistent position regardless of body length, the reading block (title / step label / accessory / body) centers in the region above the pinned nav — keeping the centered treatment and long-body scrolling — and the scroll region reserves the nav's space so it never overlaps the body text. The fix is in the shared `StepOverlay`, so both `CookingModePage` and `MealCookingModePage` get it.
