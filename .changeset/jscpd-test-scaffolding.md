---
"@spudly/ui": patch
---

Test infrastructure only: extract the repeated SSR runtime loader, source-read, element-tree, shell-page loader, page-fixture, and React Native stub scaffolding from the contract tests into shared helpers under `test/` (`ssrRuntime`, `sourceRead`, `elementTree`, `loadShellPage`, `pageFixtures`, `registerReactNativeStub`, `registerReactNativeWideStub`) and convert the test files to use them. No component or API changes; every test's assertions and behavior are unchanged. Stories/tests duplication drops from 10.92% to 6.00%, and the `jscpd:stories-tests` ratchet threshold is lowered from 10.93 to 6.01 (Part of #979, tranche 1).
