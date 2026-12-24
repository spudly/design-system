# The two storybooks

The design system has exactly two storybooks — a **react storybook**
(web) and a **react-native storybook** — over one shared set of CSF
story files in `src/`. Neither is the "main" one: the react storybook
is the web rendering surface (Chromatic), the react-native storybook
is the native rendering surface (Chromatic React Native), and a
component or page is only covered when it appears in both. This
structure is B1 of the design-system completion program (#121,
#122).

## The pair

|                     | React storybook (web)                                                                                                                                         | React Native storybook                                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config              | `apps/storybook-web/.storybook/`                                                                                                                                | `apps/storybook-native/.rnstorybook/`                                                                                                                                                                                                    |
| Renderer            | `@storybook/react-vite`                                                                                                                                       | `@storybook/react-native` in the Expo host app `apps/storybook-native`                                                                                                                                                                   |
| Stories glob        | `../src/**/*.stories.@(ts                                                                                                                                     | tsx)`                                                                                                                                                                                                                             | `../../../src/**/*.stories.@(ts | tsx)` (same tree) |
| Inclusion mechanism | Storybook indexer over the glob                                                                                                                               | Generated `.rnstorybook/storybook.requires.ts` (Metro `require.context` over the same glob)                                                                                                                                       |
| Dev command         | `npm run storybook:react` (repo root)                                                                                                                         | `npm run storybook:react-native` (repo root or in `apps/storybook-native`)                                                                                                                                                               |
| Build command       | `npm run build-storybook:react`                                                                                                                               | The host app build (Expo); registry refresh: `npm run generate` in `apps/storybook-native`                                                                                                                                               |
| CI                  | `.github/workflows/chromatic.yml` — publishes to Chromatic                                                                                                    | `.github/workflows/chromatic-rn.yml` — publishes to the Chromatic React Native project (#302); `.github/workflows/android-storybook.yml` — RN bundle-check job only (#1023)                                                         |
| Publish trigger     | No push trigger; every PR publishes publish-only, snapshot comparison verdicts only on finalization PRs (`changeset-release/*` / `release/*`) (see [README](../README.md#react-storybook-web-chromatic)) | Chromatic RN: no push trigger; every PR publishes publish-only, snapshot comparison verdicts only on finalization PRs + `workflow_dispatch` |

The legacy script names `storybook` and `build-storybook` still work
as aliases for the react storybook commands — Chromatic's action
builds with the default `build-storybook` script name, so that alias
must not be removed.

## One story set, two renderers

Stories are platform-neutral CSF (Tamagui views only) living next to
the code they cover:

- Widget components: `src/widgets/<Name>.stories.tsx`, titled
  `Widgets/<Name>`.
- View components: `src/views/<Name>.stories.tsx`, titled
  `Views/<Name>` — the page fragments pages share, forms included
  (#438 Part 2).
- Page components: `src/pages/<Name>.stories.tsx`, titled
  `Pages/Eciperay/<Name>` or `Pages/Memorize/<Name>` — page stories
  are organized by app in both storybooks (#70). The two
  `Pages/Eciperay` / `Pages/Memorize` collections
  (`EciperayPages.stories.tsx`, `MemorizePages.stories.tsx`) are
  composed overview demos from #44; each page component additionally
  has its own stories rendering the real page with fixture props
  (#49).
- Preview/decorator setup is mirrored per storybook (`apps/storybook-web/.storybook/preview.tsx`
  and `apps/storybook-native/.rnstorybook/preview.tsx`): same `theme` global
  shape, different Tamagui config factory — the web combined config's
  CSS-variable font stacks are invalid on native (see
  `src/tamagui.config.ts`).

Because both storybooks load the identical files, a story added for
one side exists on the other — what differs is only whether it
renders correctly there, which is what the two CI systems check.

One deliberate behavioral difference: link presses. Stories carry
web-style app hrefs (`/recipes/...`) because the story set is
shared, but on native a scheme-less href has no handler —
`Linking.openURL` rejects and the press would do nothing. The
native host app absorbs this at its platform boundary
(`apps/storybook-native/storyLinks.ts`, #300): it wraps `Linking.openURL`
so app-style paths route to the host's browse URL with the
original path attached (logged as `DS LINK <path>`), while
scheme-bearing URLs (https:, mailto:, the capture links) pass
through untouched. The browse URL is built with expo-linking's
`createURL`, so it matches how the host was started —
`spudlyds://browse` in a native build, the `exp://…/--/browse`
form under `expo start` in Expo Go, which registers no custom
scheme. The components' contract is unchanged — hrefs are still
forwarded verbatim; real native apps pass scheme-bearing URLs of
their own.

## Coverage parity

Every widget component exported as a per-component subpath
(`@spudly/ui/widgets/<category>/<Name>`, #1270),
every view component exported as a per-component subpath
(`@spudly/ui/views/<host>/<Name>`, #1270), and
every page component exported as a per-component subpath
(`@spudly/ui/pages/<host>/<Name>`, #1270) must have
stories — and therefore appears in both storybooks. Parity is
enforced by `test/storybookParity.test.ts` (run by `npm test` and
CI), which fails when:

- a widget or page module has no sibling `.stories.tsx`, or its title
  breaks the organization above;
- the two configs' stories globs diverge;
- the committed `storybook.requires.ts` no longer matches the
  react-native config glob (regenerate: `npm run generate` in
  `apps/storybook-native`);
- a story file exports no stories.

Exceptions — files that are not components/pages and carry no
stories, by design:

- `src/widgets/accessibility.ts` — ARIA helper utilities.
- `src/widgets/layout/PageFrame.tsx` — internal page-story scaffolding
  shared by the page stories; not exported from `@spudly/ui`, and
  exercised through every page story.
- `src/pages/shared/fixtures/` — the static fixtures the page stories
  render.

If a future component is genuinely single-platform, the exception
belongs in the parity test with the reason recorded — not in a
one-sided story file, which the shared glob makes impossible anyway.

## Which CI proves what

- **React storybook** — Chromatic publishes the web rendering on
  every PR (publish-only) and snapshots it (TurboSnap-scoped) only
  on finalization PRs, per the 2026-12-17 trigger model. A
  story that fails to load on web fails the Chromatic build.
- **React Native storybook** — the bundle-check job in
  `.github/workflows/android-storybook.yml` builds the host app's
  JS bundle (Metro + codegen over the whole story graph), so a
  story that fails to load on native breaks that build; the stories
  themselves are browsable on device. (The hand-rolled DSVR
  capture/compare pipeline was removed in #1142.)
- **React Native storybook (Chromatic, #302)** — since #302 the RN
  storybook also publishes to a separate Chromatic React Native
  project, which captures the full story set on Chromatic's hosted
  Android Emulator (the host app is Android-only) and diffs against baselines accepted in
  Chromatic's UI. Since #1142 removed the hand-rolled DSVR pipeline,
  it is the authoritative native visual gate. TurboSnap is not supported for React Native, so
  each Chromatic RN build snapshots the full story set — snapshot
  comparisons therefore run only on finalization PRs
  (`changeset-release/*` / `release/*`), plus manual
  `workflow_dispatch` runs, which keep the full flow; regular PRs
  publish publish-only and main pushes never run it (Stephen's
  directive, 2026-12-17).
