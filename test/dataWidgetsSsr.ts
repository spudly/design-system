/**
 * Shared SSR harness for the widgets/data per-module tests
 * (#1032 tranche 6).
 *
 * The tranche-6 suites all carried the same boilerplate: register
 * the SVG stub, memoize a lazy runtime that picks one component
 * off the internal dist surface (or loads one built module
 * directly), and render an element to SSR HTML with the style
 * block stripped. That copy-pasted header tripped the jscpd
 * duplication threshold, so the common core lives here and each
 * module keeps its own test file and assertions, importing only
 * the loader factory and renderer it needs — the same split the
 * other test/*Shared.ts harnesses use.
 */
import "./registerSvgStub.js";

import type { ReactNode } from "react";

import {
  loadSsrComponentRuntime,
  renderSsr,
  type SsrComponentRuntime,
} from "./ssrRuntime.js";

/** Component shape the widgets/data SSR tests render. */
export type DataWidgetComponent = (props: Record<string, unknown>) => ReactNode;

/**
 * A memoized loader factory for a component picked off the
 * internal dist surface: call it once at module scope with the
 * pick, and the returned `loadRuntime` loads (once) the shared
 * SSR runtime carrying that pick.
 */
export function createSsrLoader<T extends Record<string, unknown>>(
  pick: (dist: Record<string, unknown>) => T,
): () => Promise<SsrComponentRuntime<T>> {
  let runtimePromise: Promise<SsrComponentRuntime<T>> | undefined;
  return () => {
    runtimePromise ??= loadSsrComponentRuntime(pick);
    return runtimePromise;
  };
}

/**
 * A memoized loader factory for a built module loaded directly
 * by path (for components internal to a widget, not exported
 * from the widgets barrel). `modulePath` is relative to `dist/`
 * without the `.js` extension, e.g.
 * "widgets/data/RowTextContent"; `pick` maps the module's
 * exports onto the caller's shape.
 */
export function createDistModuleLoader<T>(
  modulePath: string,
  pick: (mod: Record<string, unknown>) => T,
): () => Promise<T> {
  let modulePromise: Promise<T> | undefined;
  return () => {
    modulePromise ??= (async () => {
      const mod = (await import(`../dist/${modulePath}.js`)) as Record<string, unknown>;
      return pick(mod);
    })();
    return modulePromise;
  };
}

/** Render an element to SSR HTML with the style block stripped. */
export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

/**
 * Render under the fixture VoiceProvider with apostrophes
 * unescaped: for components whose subtree reads the app-supplied
 * voice (Alert, SelectField) and for copy carrying apostrophes,
 * which SSR escapes as &#x27;.
 */
export async function renderToHtmlWithVoice(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true, voice: true, unescapeApostrophes: true });
}
