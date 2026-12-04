---
"@spudly/ui": patch
---

SearchField now presents search keyboard semantics by default: the keyboard action key is a Search action (`enterKeyHint="search"` on web, `returnKeyType="search"` on native) instead of the generic "next field" action, so pressing it fires submit editing. A caller-supplied `enterKeyHint` or `returnKeyType` still overrides the default.
