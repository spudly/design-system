---
"@spudly/ui": patch
---

Fix the `StepOverlay` Done pill's decorative backdrop escaping the pill and swallowing presses over the full overlay (#1138): the backdrop now renders inside its own positioned wrapper within the pill, so its offset parent is that wrapper rather than the overlay shell, and it carries `pointerEvents: "none"` — it is purely decorative, so it can never intercept presses meant for the step content or the caller's Prev/Next navigation beneath it. In cook mode the Next button on the first step (no Back button) is clickable again on every step.
