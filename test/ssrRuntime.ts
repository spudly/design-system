/* eslint-disable max-lines -- one shared SSR runtime for the contract tests; splitting it across files would scatter the loader every suite imports (#902 T4) */
/**
 * Shared SSR runtime scaffolding for the contract tests (#979).
 *
 * Most runtime test files carried the same lazy loader: import
 * React, react-dom/server, Tamagui, and the internal dist surface,
 * memoize the promise, and render an element inside a
 * TamaguiProvider (optionally a VoiceProvider) for SSR assertions.
 * Only the component picks from the dist surface differ per file,
 * so the common core lives here and each file keeps a thin
 * `loadRuntime` that maps the core (plus any extra dist modules it
 * loads directly) onto its own Runtime type.
 *
 * Loads stay lazy for the reason the per-file copies stated: the
 * source-scan tests in the same file must still run and report
 * when the build output is missing or broken.
 */
import assert from "node:assert/strict";

import { createElement } from "react";
import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

async function loadSsrCoreImpl() {
  const reactModule = await import("react");
  const React = reactModule.default;
  const h = reactModule.createElement;
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: ReactNode) => string;
  };
  const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
  const dist: Record<string, unknown> = await loadInternalDist();
  return {
    React,
    h,
    renderToString,
    TamaguiProvider: TamaguiProvider as TestComponent,
    dist,
    createTamaguiConfig: dist.createTamaguiConfig as (theme: unknown) => unknown,
    baseTheme: dist.baseTheme,
  };
}

export type SsrCore = Awaited<ReturnType<typeof loadSsrCoreImpl>>;

let corePromise: Promise<SsrCore> | undefined;

/** The shared lazy SSR core: React, renderToString, Tamagui, dist. */
export function loadSsrCore(): Promise<SsrCore> {
  corePromise ??= loadSsrCoreImpl();
  return corePromise;
}

async function loadVoiceRuntimeImpl() {
  const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
  const voiceModule = (await import("../dist/voice/index.js")) as Record<string, unknown>;
  return {
    VoiceProvider: voiceModule.VoiceProvider as TestComponent,
    fixtureVoice: voiceFixtures.fixtureVoice,
    fixtureVoicePseudoLocale: voiceFixtures.fixtureVoicePseudoLocale,
  };
}

export type VoiceRuntime = Awaited<ReturnType<typeof loadVoiceRuntimeImpl>>;

let voicePromise: Promise<VoiceRuntime> | undefined;

/** The shared lazy voice pair: VoiceProvider + the fixture voice. */
export function loadVoiceRuntime(): Promise<VoiceRuntime> {
  voicePromise ??= loadVoiceRuntimeImpl();
  return voicePromise;
}

/**
 * Render an element to SSR HTML inside a TamaguiProvider built
 * from the dist config — the standard wrapper the per-file
 * `renderToHtml` copies shared. Options cover the two variations
 * those copies had: wrap in the fixture VoiceProvider, and strip
 * the Tamagui CSS block (assertions about element attributes, not
 * stylesheet text).
 */
type RenderSsrOptions = {
  voice?: boolean;
  voiceValue?: unknown;
  stripStyle?: boolean;
  unescapeApostrophes?: boolean;
};

async function wrapWithVoice(element: ReactNode, options?: RenderSsrOptions): Promise<ReactNode> {
  if (!options?.voice && options?.voiceValue === undefined) return element;
  const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
  return createElement(
    VoiceProvider,
    { voice: options.voiceValue === undefined ? fixtureVoice : options.voiceValue },
    element,
  );
}

function postProcessSsrHtml(html: string, options?: RenderSsrOptions): string {
  let out = html;
  if (options?.stripStyle) {
    const styleEnd = out.lastIndexOf("</style>");
    out = styleEnd === -1 ? out : out.slice(styleEnd + "</style>".length);
  }
  if (options?.unescapeApostrophes) {
    out = out.replaceAll("&#x27;", "'");
  }
  return out;
}

export async function renderSsr(element: ReactNode, options?: RenderSsrOptions): Promise<string> {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadSsrCore();
  const config = createTamaguiConfig(baseTheme);
  const content = await wrapWithVoice(element, options);
  const html = renderToString(
    createElement(TamaguiProvider, { config, defaultTheme: "light" }, content),
  );
  return postProcessSsrHtml(html, options);
}

/** Fixture-voice shape the voice contract tests use (#979 tranche 2). */
export type FixtureVoice = Record<string, Record<string, string>>;

/** The fixture voice with one section's slots replaced by sentinels. */
export function sentinelVoice(
  fixtureVoice: FixtureVoice,
  section: string,
  overrides: Record<string, string>,
): FixtureVoice {
  return { ...fixtureVoice, [section]: { ...fixtureVoice[section], ...overrides } };
}

/**
 * Render SSR HTML under a voice (#979 tranche 2): with a supplied
 * voice value, or under the fixture voice when none is given.
 * Apostrophes are unescaped either way.
 */
export async function renderWithVoice(element: ReactNode, voice?: unknown): Promise<string> {
  return voice === undefined
    ? renderSsr(element, { voice: true, unescapeApostrophes: true })
    : renderSsr(element, { voiceValue: voice, unescapeApostrophes: true });
}

/**
 * Load several built dist modules by path (relative to `dist/`,
 * no extension) and merge their exports — the page/view module
 * fan-out the voice contract tests' loaders share.
 */
async function loadDistModules(names: string[]): Promise<Record<string, unknown>> {
  const merged: Record<string, unknown> = {};
  for (const name of names) {
    Object.assign(merged, (await import(`../dist/${name}.js`)) as Record<string, unknown>);
  }
  return merged;
}

/**
 * The element-tree page tests' `TestRuntime` core (#979 tranche
 * 4): React with an untyped-result createElement, an
 * unknown-element SSR renderer, the providers as `unknown`
 * (these suites only pass them through), the voice fixture, and
 * the config builder; files intersect it with their page picks.
 */
export type ElementPageRuntime<T extends Record<string, unknown>> = {
  React: {
    createElement: (
      type: unknown,
      props: Record<string, unknown> | null,
      ...children: unknown[]
    ) => unknown;
  };
  renderToString: (element: unknown) => string;
  TamaguiProvider: unknown;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: unknown;
  fixtureVoice: unknown;
} & T;

/**
 * Load the SSR core, the voice pair, and one built page module
 * onto an `ElementPageRuntime` (#979 tranche 4) — the loader the
 * element-tree page tests shared verbatim. `pageModulePath` is
 * resolved relative to this helper (test/), e.g.
 * "../dist/pages/eciperay/HomePage.js"; `pick` maps the loaded
 * page module (and the dist surface) onto the caller's picks and
 * may load further dist modules itself.
 */
export async function loadElementPageRuntime<T extends Record<string, unknown>>(
  pageModulePath: string,
  pick: (ctx: { pages: Record<string, unknown>; dist: Record<string, unknown> }) => Promise<T>,
): Promise<ElementPageRuntime<T>> {
  const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
  const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
  const pages = (await import(pageModulePath)) as Record<string, unknown>;
  const extra = await pick({ pages, dist });
  return {
    React: React as unknown as ElementPageRuntime<T>["React"],
    renderToString: renderToString as ElementPageRuntime<T>["renderToString"],
    TamaguiProvider,
    createTamaguiConfig: dist.createTamaguiConfig as ElementPageRuntime<T>["createTamaguiConfig"],
    baseTheme: dist.baseTheme,
    VoiceProvider,
    fixtureVoice,
    ...extra,
  };
}

/**
 * The common core of the per-file `Runtime` types (#979 tranche
 * 2): every SSR contract test's runtime carries these five
 * members; files intersect it with their own component picks.
 */
/**
 * The typed-React core of the SSR contract tests' `Runtime`
 * types (#979 tranche 4): React as the real module type, the
 * SSR renderer, the Tamagui provider in its config-optional
 * shape, the config builder, and the base theme; files
 * intersect it with their own component picks. Sibling of
 * `SsrRuntimeBase` (whose React is deliberately `unknown` for
 * the element-tree suites).
 */
export type TypedSsrRuntime<T extends Record<string, unknown>> = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: import("react").ComponentType<{
    config?: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
} & T;

/**
 * Load the SSR core and pick components from the dist surface
 * onto a `TypedSsrRuntime` (#979 tranche 4) — the loader the
 * typed-React widget SSR tests shared verbatim.
 */
export async function loadDistSsrRuntime<T extends Record<string, unknown>>(
  pick: (dist: Record<string, unknown>) => T,
): Promise<TypedSsrRuntime<T>> {
  const core = await loadSsrCore();
  return {
    React: core.React as unknown as TypedSsrRuntime<T>["React"],
    renderToString: core.renderToString,
    TamaguiProvider: core.TamaguiProvider as unknown as TypedSsrRuntime<T>["TamaguiProvider"],
    createTamaguiConfig: core.createTamaguiConfig,
    baseTheme: core.baseTheme,
    ...pick(core.dist),
  };
}

export type SsrRuntimeBase = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
};

/** Runtime shape for a voice-wrapped single-component SSR test (#979 tranche 2). */
export type VoiceComponentRuntime<T extends Record<string, unknown>> = SsrRuntimeBase & {
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
} & T;

/**
 * Load the SSR + voice core and pick components from the dist
 * surface — the loader the voice-wrapped component contract
 * tests share verbatim (#979 tranche 2).
 */
export async function loadVoiceComponentRuntime<T extends Record<string, unknown>>(
  pick: (dist: Record<string, unknown>) => T,
): Promise<VoiceComponentRuntime<T>> {
  const core = await loadSsrCore();
  const voice = await loadVoiceRuntime();
  return {
    React: core.React,
    renderToString: core.renderToString,
    TamaguiProvider: core.TamaguiProvider,
    createTamaguiConfig: core.createTamaguiConfig,
    baseTheme: core.baseTheme,
    VoiceProvider: voice.VoiceProvider,
    fixtureVoice: voice.fixtureVoice,
    ...pick(core.dist),
  };
}

export type SsrComponentRuntime<T extends Record<string, unknown>> = SsrRuntimeBase & T;

/**
 * Load the SSR core and pick components from the dist surface
 * onto an `SsrComponentRuntime` (#979 tranche 4) — the no-voice
 * sibling of `loadVoiceComponentRuntime`, for the widget SSR
 * tests that render without a voice provider.
 */
export async function loadSsrComponentRuntime<T extends Record<string, unknown>>(
  pick: (dist: Record<string, unknown>) => T,
): Promise<SsrComponentRuntime<T>> {
  const core = await loadSsrCore();
  return {
    React: core.React,
    renderToString: core.renderToString,
    TamaguiProvider: core.TamaguiProvider,
    createTamaguiConfig: core.createTamaguiConfig,
    baseTheme: core.baseTheme,
    ...pick(core.dist),
  };
}

/** Render SSR HTML under the fixture voice (no apostrophe unescaping). */
export async function renderVoiceSsr(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
}

/** createElement shape the element-tree page tests use (#979 tranche 2). */
type SsrCreateElement = (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: ReactNode[]
) => ReactNode;

/**
 * The common core of the element-tree page tests' `TestRuntime`
 * types (#979 tranche 2): React with a typed createElement, the
 * SSR renderer, providers, voice fixture, and config builder;
 * files intersect it with their own component picks.
 */
export type SsrPageRuntime<Extra extends Record<string, unknown>> = {
  React: { createElement: SsrCreateElement };
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: (props: Record<string, unknown>) => ReactNode;
  VoiceProvider: (props: Record<string, unknown>) => ReactNode;
  fixtureVoice: unknown;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
} & Extra;

/** Runtime shape for a voice-wrapped page-module SSR test (#979 tranche 3). */
export type VoicePagesRuntime<T extends Record<string, unknown>, V = FixtureVoice> = {
  h: typeof createElement;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  VoiceProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  fixtureVoice: V;
} & T;

/**
 * Load the SSR + voice core plus several built page modules —
 * the loader the page voice contract tests shared verbatim
 * (#979 tranche 3): core, voice pair, and the `loadDistModules`
 * fan-out, mapped onto the caller's component picks.
 */
export async function loadVoicePagesRuntime<T extends Record<string, unknown>, V = FixtureVoice>(
  names: string[],
): Promise<VoicePagesRuntime<T, V>> {
  const { h, renderToString, TamaguiProvider, dist } = await loadSsrCore();
  const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
  const pages = await loadDistModules(names);
  return {
    h,
    renderToString,
    TamaguiProvider,
    VoiceProvider,
    createTamaguiConfig: dist.createTamaguiConfig as (theme: unknown) => unknown,
    baseTheme: dist.baseTheme,
    fixtureVoice: fixtureVoice as V,
    ...pages,
  } as VoicePagesRuntime<T, V>;
}

/** Runtime shape for a voice-wrapped dist-surface SSR test (#979 tranche 3). */
export type VoiceDistRuntime<T extends Record<string, unknown>, V = FixtureVoice> = {
  React: SsrCore["React"];
  h: SsrCore["h"];
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  VoiceProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  fixtureVoice: V;
  fixtureVoicePseudoLocale: V;
} & T;

/**
 * Load the SSR + voice core and pick named components from the
 * dist surface — the loader the voice contract tests for views
 * and widgets shared verbatim (#979 tranche 3).
 */
export async function loadVoiceDistRuntime<T extends Record<string, unknown>, V = FixtureVoice>(
  names: string[],
): Promise<VoiceDistRuntime<T, V>> {
  const core = await loadSsrCore();
  const voice = await loadVoiceRuntime();
  const picks: Record<string, unknown> = {};
  for (const name of names) picks[name] = core.dist[name];
  return {
    React: core.React,
    h: core.h,
    renderToString: core.renderToString,
    TamaguiProvider: core.TamaguiProvider,
    VoiceProvider: voice.VoiceProvider,
    createTamaguiConfig: core.createTamaguiConfig,
    baseTheme: core.baseTheme,
    fixtureVoice: voice.fixtureVoice as V,
    fixtureVoicePseudoLocale: voice.fixtureVoicePseudoLocale as V,
    ...picks,
  } as VoiceDistRuntime<T, V>;
}
/** Render SSR HTML under the fixture voice, or without any
 * voice provider when `withVoice` is false (#979 tranche 3) —
 * the render wrapper the banner/editor voice tests shared. */
export async function renderFixtureVoiceSsr(element: ReactNode, withVoice = true): Promise<string> {
  return withVoice
    ? renderSsr(element, { voice: true, unescapeApostrophes: true })
    : renderSsr(element, { unescapeApostrophes: true });
}

/**
 * Headings in SSR HTML, in document order (#979 tranche 4):
 * every element carrying role="heading", with its aria-level
 * and text — the scan the landing/legal page suites shared.
 */
export function renderedHeadings(html: string) {
  const headings = [];
  const pattern = /<[a-zA-Z][^>]*role="heading"[^>]*>([^<]*)/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const tag = match[0].slice(0, match[0].indexOf(">") + 1);
    const level = /aria-level="(\d)"/.exec(tag);
    headings.push({
      level: level ? Number(level[1]) : null,
      text: match[1].trim(),
    });
  }
  return headings;
}

/**
 * Load the SSR + voice core and pick components from the dist
 * surface AND from extra built modules the caller loads itself
 * (#979 final tranche) — for the suites whose runtime picks span
 * both the dist surface and page modules loaded directly.
 */
export async function loadExtendedVoiceRuntime<T extends Record<string, unknown>>(
  pick: (dist: Record<string, unknown>) => Promise<T>,
): Promise<VoiceComponentRuntime<T>> {
  const base = await loadVoiceComponentRuntime(() => ({}));
  const core = await loadSsrCore();
  const extra = await pick(core.dist);
  return { ...base, ...extra };
}

/**
 * The opening-tag attributes of the button rendering a label
 * in SSR HTML (#979 final tranche) — the scan the picker/image
 * view suites each carried verbatim.
 */
export function buttonAttrs(html: string, label: string): string {
  const idx = html.indexOf(label);
  assert.ok(idx !== -1, `the "${label}" button renders`);
  const start = html.lastIndexOf("<button", idx);
  const end = html.indexOf(">", start);
  return html.slice(start, end);
}
