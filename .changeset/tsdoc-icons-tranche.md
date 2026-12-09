---
"@spudly/ui": patch
---

Document the remaining icons component props with TSDoc (#1037, icons tranche): all 20 previously undocumented members of the `IconElement` union in Icon — the `kind` discriminator and the geometry fields of its path, polyline, line, circle, and rect variants — now explain what each field does and how a consumer supplies Feather element data through the base `Icon`'s `elements` prop. The union variants were expanded to multi-line so each member can carry its comment; same members, same types. Comment-only change; no behavior or visual change.
