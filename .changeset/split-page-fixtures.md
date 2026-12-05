---
"@spudly/ui": patch
---

Split the shared page fixtures into one file per fixture (#1045): `src/pages/shared/fixtures.ts` is replaced by `src/pages/shared/fixtures/`, one module per fixture with no barrel file, and every story/test importer points directly at the fixture file it uses. Test and story infrastructure only — fixture data is byte-identical, and there are no component or API changes.
