---
"@spudly/ui": patch
---

Internal refactor with no user-visible effect: both Storybooks now live as app packages under apps/ — the web Storybook moved from the repo-root .storybook/ config into apps/storybook-web (its own package.json and lockfile, root scripts delegating to it, the root build-storybook alias kept for Chromatic), matching apps/storybook-native. No component, page, or story rendering changes.
