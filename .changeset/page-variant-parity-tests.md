---
"@spudly/ui": patch
---

RecipeDetailPage's guest and owner forms are combined into one component (#1013): the overview, ingredients, and instructions sections — plus the servings/scale controls, the substitutions block, and the cooking-tip lines — are now single implementations that render both variants from props, instead of the owner form's page-local panels duplicating the guest form's shared-panel composition. Variant differences (the metadata pill's parts, where the servings/scale controls sit, owner-only sections, the guest's tip lines last) are props and placement, so parity between the forms is structural and the page-variant parity tests are removed. The guest form's overview now renders through the same header composition as the owner's (hero-variant image, display title); no props contract changes.
