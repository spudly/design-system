---
"@spudly/ui": minor
---

Add an optional `featureFour` prop to `LandingPage` (#1126): when you pass a fourth feature (title + description, the same `LandingPageFeature` shape as the first three), the landing page renders it as a fourth feature card after the original three — four across where the feature row has room, wrapping two-by-two or stacked at narrower widths instead of squeezing. When you omit `featureFour`, the page renders the original three cards exactly as before.
