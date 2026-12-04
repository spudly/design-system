---
"@spudly/ui": patch
---

The remaining source-reading contract tests now verify components, pages, and workflows at runtime — rendering the built output and asserting the behavior, copy, and exports that actually ship — instead of reading source files, and the local `no-source-reads-in-tests` lint rule is promoted to error so new source-reading tests fail lint. No component or page behavior changes.
