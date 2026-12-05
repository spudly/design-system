---
"@spudly/ui": patch
---

Add `HostActionButtonView`, a root-exported action-button surface for hosts (#1056). Hosts compose it for modal and form-section actions — a label plus a press callback, or an `href` for the link form — with primary / secondary / danger / accent variants, sm / md / lg sizes, and disabled, ghost, and grow states, replacing host-local Tamagui pressables such as eciperay RecipeForm's `FieldButton`.
