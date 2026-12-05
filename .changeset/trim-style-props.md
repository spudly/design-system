---
"@spudly/ui": patch
---

Trim the internal style-prop table to the 15 margin props its only consumer uses (#1038): `eslintRules/styleProps.mjs` now carries exactly the margin subset of Tamagui's style props (`marginTrim` excluded — it trims children's margins rather than adding a margin), and the no-margin-spacing rule takes the table as its ban set directly instead of filtering the full 613-name surface. The rule's banned set is unchanged.
