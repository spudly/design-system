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
export async function renderSsr(
  element: ReactNode,
  options?: {
    voice?: boolean;
    voiceValue?: unknown;
    stripStyle?: boolean;
    unescapeApostrophes?: boolean;
  },
): Promise<string> {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadSsrCore();
  const config = createTamaguiConfig(baseTheme);
  let content: ReactNode = element;
  if (options?.voice || options?.voiceValue !== undefined) {
    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    content = createElement(
      VoiceProvider,
      { voice: options.voiceValue === undefined ? fixtureVoice : options.voiceValue },
      element,
    );
  }
  let html = renderToString(
    createElement(TamaguiProvider, { config, defaultTheme: "light" }, content),
  );
  if (options?.stripStyle) {
    const styleEnd = html.lastIndexOf("</style>");
    html = styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
  }
  if (options?.unescapeApostrophes) {
    html = html.replaceAll("&#x27;", "'");
  }
  return html;
}
