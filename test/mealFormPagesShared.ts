/**
 * Shared SSR harness for the meal form page tests
 * (#1032 tranche 9 dedup): the memoized extended-voice
 * loader, the voice SSR render with the form pages'
 * options, and the null-returning handler stub both files
 * used for the host callbacks they do not exercise.
 */
import type { ReactNode } from "react";

import { loadExtendedVoiceRuntime, renderSsr, type VoiceComponentRuntime } from "./ssrRuntime.js";

/** A memoized loader for one form page's extended-voice runtime. */
export function createFormPageLoader<T extends Record<string, unknown>>(
  extras: () => Promise<T>,
): () => Promise<VoiceComponentRuntime<T>> {
  let runtimePromise: Promise<VoiceComponentRuntime<T>> | undefined;
  return () => {
    runtimePromise ??= loadExtendedVoiceRuntime(extras);
    return runtimePromise;
  };
}

/** Render a form page through voice SSR with the shared options. */
export async function renderFormPageToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true, unescapeApostrophes: true });
}

/** Host-callback stub for props a test does not exercise. */
export const formPageNoop = (): null => null;
