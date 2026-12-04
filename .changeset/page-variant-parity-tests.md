---
"@spudly/ui": patch
---

RecipeDetailPage gains page-variant parity tests (#1013): the owner form and both guest forms (signed-in non-owner, signed-out) are asserted to render the shared sections — instructions, ingredients, and the overview meta treatment — with identical presentation, capturing the props each form hands the shared widgets and comparing the rendered output, so a design change applied to one form fails CI until the other form matches or the difference is recorded in the test as an explicit divergence. No component or page behavior changes.
