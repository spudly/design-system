# @spudly/ui

The shared design system for Spudly apps — currently **Eciperay** and **Memorize**,
plus any future apps. One brand-neutral core, per-app themes, universal
(React web + React Native) components.

**Exports (#1258, @spudly/ui 20.0.0): there is no package root
entry — each layer ships as its own subpath export**, so hosts
import a layer directly and bundlers split code per entry:
`@spudly/ui/tamagui.config` (home of `createTamaguiConfig`, the
factory each app uses to build its app-level Tamagui config from
the brand themes in the per-theme subpaths below). Widgets have no layer
subpath (#1270): each widget module ships as its own
per-component subpath mirroring `src/widgets` — for example
`import { Button } from "@spudly/ui/widgets/actions/Button"`.
Views likewise have no layer subpath (#1270): each view module
ships as its own per-component subpath mirroring `src/views` —
for example
`import { SignInForm } from "@spudly/ui/views/eciperay/SignInForm"`.
Pages likewise have no layer subpath (#1270): each page module
ships as its own per-component subpath mirroring `src/pages` —
for example
`import { RecipesPage } from "@spudly/ui/pages/eciperay/RecipesPage"`.
Apps consume pages that way. Icons likewise have no layer
subpath (#1270): each icon module ships as its own per-icon
subpath mirroring `src/icons` — for example
`import { Icon } from "@spudly/ui/icons/Icon"` and
`import { BrandMark } from "@spudly/ui/icons/BrandMark"`.
Contexts likewise have no layer subpath (#1270): each context
module ships as its own per-context subpath mirroring
`src/contexts` — for example
`import { LoadingScope } from "@spudly/ui/contexts/LoadingScope"`.
Themes likewise have no layer subpath (#1270): each theme
module ships as its own per-theme subpath mirroring
`src/themes` — for example
`import { baseTheme } from "@spudly/ui/themes/base"`,
`import { eciperayTheme } from "@spudly/ui/themes/eciperay"`, and
`import { tagColorNames } from "@spudly/ui/themes/tagColors"`.
Tokens likewise have no layer subpath (#1270): each token
module ships as its own per-token subpath mirroring
`src/tokens` — for example
`import { colors } from "@spudly/ui/tokens/colors"`,
`import { typography } from "@spudly/ui/tokens/typography"`, and
`import { tokens } from "@spudly/ui/tokens/tokens"` (the aggregate
object the barrel itself defined, now its own module).
Voice likewise has no layer subpath (#1270): the voice module
ships as its own per-module subpath mirroring `src/voice` —
`import { VoiceProvider, useVoice } from "@spudly/ui/voice/Voice"`.
That was the final layer barrel (#1270 tranche 8): no layer
barrel remains. The package
declares `sideEffects: ["**/*.css"]`: no JS module performs
work on import, so unused JS modules drop out of any entry's
graph, while the exported per-brand CSS files are treated as
side-effectful so a bare stylesheet import is never discarded.

Per-brand exports (#1254, 2026-12-18; renamed per-brand in #1260,
Stephen's 2026-12-18 naming directives): two styles subpath
exports — `@spudly/ui/styles/eciperay.css`, the Tamagui
configuration CSS the build generates into
`dist/styles/eciperay.css` for the Eciperay (Warm Harvest) brand,
and `@spudly/ui/styles/emindray.css`, the same configuration CSS
generated from the Emindray (Quiet Dawn) brand theme into
`dist/styles/emindray.css` — so each brand's apps can serve their
own brand's configuration CSS as a cacheable stylesheet instead
of inlining it in every server-rendered page. No generic
`./styles.css` export ships. They are build artifacts, not a
module surface: no JavaScript or types are exported through
them.

## What's inside

- `src/tokens/` — design tokens: colors, typography, spacing, radii, shadows.
  Single source of truth; every value is plain and serializable. **Currently
  placeholder values** — the design direction step will finalize them.
- `src/themes/` — `baseTheme` (brand-neutral) plus per-app overrides:
  `eciperayTheme`, `memorizeTheme`. Themes override semantic colors and font
  family only, proving the mechanism; real brand values come later.
- `src/widgets/` — universal components built with
  [Tamagui](https://tamagui.dev) `styled()`. Today: `Button`
  (`variant`: primary | secondary | ghost; `size`: sm | md | lg; `disabled`).
- `src/views/` — page fragments shared between pages, forms
  included (#438): composed from the widget components; published
  as per-component subpaths mirroring this folder (#1270), e.g.
  `@spudly/ui/views/eciperay/SignInForm`.
- `src/tamagui.config.ts` — `createTamagui` wiring the tokens in for
  consumers that want `$token` shorthands and `TamaguiProvider`.

## Install (in a consumer app repo)

This package is published **privately** via GitHub Packages. Each app repo needs
one line in its `.npmrc` (create the file at the repo root if absent):

```ini
@spudly:registry=https://npm.pkg.github.com
```

Then:

```sh
npm install @spudly/ui
```

Local auth is a one-time `npm login --registry=https://npm.pkg.github.com`
(or a `//npm.pkg.github.com/:_authToken` line in `~/.npmrc`). CI uses the
built-in `GITHUB_TOKEN` — see `.github/workflows/`.

```tsx
import { RecipesPage } from "@spudly/ui/pages/eciperay/RecipesPage";

// Pages are controlled components: the app keeps all state and
// business logic and drives the page entirely through props.
<RecipesPage
  ownTitle="Your recipes"
  ownRecipes={ownRecipes}
  loadingOwn={loadingOwn}
  discoveryTitle="Discover"
  discoveryRecipes={discoveryRecipes}
  loadingDiscovery={loadingDiscovery}
  // …the rest of the page's props: filter values in, change
  // callbacks out, press callbacks out
/>;
```

## How theming works

Components never hardcode app branding. They read the raw `tokens` (or a
theme's `semantic` roles). The brand themes ship as per-theme
subpaths (`@spudly/ui/themes/eciperay`, `@spudly/ui/themes/memorize`,
`@spudly/ui/themes/base`), so a consuming app picks its theme there and
creates its own Tamagui config with `createTamaguiConfig` from
`@spudly/ui/tamagui.config` — `createTamaguiConfig(eciperayTheme)`
(or `memorizeTheme` / `baseTheme`) — in app-owned code, exactly
once (Tamagui keeps one global config; see
`src/tamagui.config.ts`). Tokens ship as per-token subpaths
(`@spudly/ui/tokens/colors`, `@spudly/ui/tokens/typography`,
`@spudly/ui/tokens/tokens`, and the rest of `src/tokens`). To
theme a new app inside this repo, copy
`src/themes/memorize.ts`, override the semantic colors and font family,
and export it. The base ramp stays shared so components keep working
everywhere.

## Release process

Releases are automated with [Changesets](https://github.com/changesets/changesets):

1. In a PR that changes the package, run `npx changeset` and describe the
   bump (patch/minor/major).
2. Merge to `main`. The `release` workflow opens/updates a "Version Packages"
   PR; merging it publishes to GitHub Packages.
3. Consumers upgrade on their own schedule — Eciperay can stay on 1.4 while
   Memorize tries 2.0.

### Writing changesets

Every PR that changes `src/**` must include a changeset — a CI check fails
the PR if `src/**` changed but no `.changeset/*.md` file was added or
modified. (The "Version Packages" PR and Dependabot PRs are exempt, as are
PRs that don't touch `src/**`, such as docs- or CI-only changes.)

For user-visible changes, write the changeset description in testable,
user-visible terms: say what changed for a user of the consuming apps, and
name the pages or components affected. Changesets generates the changelog
for each release from these descriptions, and the consuming apps
(Eciperay, Memorize) build the manual test scope for a version bump from
that changelog — a vague description means the change can be missed when
an app pulls in the new version. If a change is an internal refactor with
no user-visible effect, say so plainly in the description.

## React storybook (web, Chromatic)

The design system has two storybooks over one shared set of story
files — this react (web) storybook and the react-native storybook
below. The structure, commands, and the coverage-parity rule are
documented in [docs/storybooks.md](docs/storybooks.md).

Chromatic publishes on every pull request (trigger model,
Stephen, 2026-12-17): pushes to `main` never publish, but every PR
gets a publish-only run via `.github/workflows/chromatic.yml` — the
job exits as soon as the Storybook build is uploaded, so a browsable
build URL exists for every change and the run never waits on
snapshot results. No label and no gates are involved.

Snapshot comparisons run only on releases being finalized: a PR
whose head branch is the Version Packages branch
(`changeset-release/*`) or a release finalization branch
(`release/*`) runs the full flow — Chromatic diffs story snapshots
against the newest build with accepted baselines, visual changes
show up as a failing/check-pending Chromatic status until they are
accepted in Chromatic's UI, and accepting the finalization build
sets the baseline for the next release. That acceptance is the
visual-regression gate at finalization.

Snapshots are metered (Chromatic's free tier allows 5,000/month,
and a full build is ~284 snapshots — 142 stories × 2 themes).
Publish-only is an early exit, not a capture suppression:
Chromatic still captures snapshots for an uploaded build
server-side and those captures are metered — TurboSnap scopes
them to the stories a change actually affects instead of the full
suite. What finalization builds alone carry is the comparison
verdict: waiting on snapshot results and accepting baselines.

One-time setup:

1. Create a Chromatic project linked to this GitHub repo (chromatic.com →
   Add project). Chromatic's free tier covers this project's volume.
2. Copy the project token into a repository secret named
   `CHROMATIC_PROJECT_TOKEN` (Settings → Secrets and variables → Actions).
   Until the secret exists, the publish step fails — confined to the
   chromatic check; CI is unaffected.
3. For Dependabot PRs, add the same value as a **Dependabot** secret with
   the same name (Settings → Secrets and variables → Dependabot):
   Dependabot-triggered runs cannot read Actions secrets.
   Fork PRs are skipped entirely — they never receive secrets, by design.

## React Native storybook

The same stories also run on Android in the react-native storybook:
the Expo host app in `apps/storybook-native` mounts them via
@storybook/react-native, and Chromatic's React Native project
(`.github/workflows/chromatic-rn.yml`) is the visual-regression
service of record for the native rendering — the on-device
counterpart to the web Chromatic project, covering the native-only
rendering bugs web snapshots cannot see (e.g. eciperay#162). The
hand-rolled DSVR capture/compare pipeline that previously
screenshot-compared page stories against committed baselines was
removed in #1142; its baselines (`src/**/__snapshots__/`) are gone
and no in-repo capture workflow remains.

### Full-page demo stories (Pages)

Alongside the component stories, `src/pages/` holds page stories
organized by app: the composed overview collections for each app's
core screens — Eciperay: Recipes browse, Recipe detail, Meal plans,
Shared-with-me; Memorize: Home / verse search, Passage view,
Memorization session, Progress — and, per page component, stories
rendering the real page component with fixture props (#49).
Component screenshots
alone do not show how the pieces compose on a real screen, so the
pages are composed from the real `@spudly/ui` components, in the app's
brand theme, inside a fixed phone-width frame, and Chromatic
screenshots them on every PR alongside the component stories — a
deliberate layout change to a demo page produces a reviewable
Chromatic diff like any other story. Scope note: these are **web**
screenshots — they guard page composition and web rendering. They
would not have caught spudly/eciperay#162 itself: its root cause was a
native-only SearchField glyph defect that rendered correctly on web
and only exploded under Android's text layout. That native class is
what the on-device Storybook work (issue #43) covers.

Rules for keeping that coverage meaningful:

- Stories render only the static fixtures in `src/pages/fixtures.ts` —
  no network, no real API/auth, no clocks or relative timestamps, no
  external images — so diffs reflect layout, not data churn.
- When a real app screen's layout changes deliberately, update its page
  story in the same spirit: the page stories are the visual spec for
  whole screens, kept here alongside the components they compose.
- On-device (Android) coverage of these pages follows via the
  on-device Storybook work (issue #43).

## Next steps

1. **Design brief** — one page: product personality, audience, adjectives,
   anti-goals (AI drafts, human reacts).
2. **AI visual directions** — generate 3–5 visual directions for key screens,
   pick one.
3. **Finalize tokens** — replace the placeholder ramps/scale with the real
   palette, type scale, radii; verify WCAG contrast on text pairs.
4. **Build primitives** — one at a time (Text, Input, Card, …), each with a
   Storybook story, accessibility props, and visual regression coverage.
5. **Use-case tests** — Playwright (web) + Maestro (native) on the apps.
