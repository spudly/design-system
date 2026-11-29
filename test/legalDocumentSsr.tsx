/**
 * Shared SSR harness for the LegalDocumentPage contract tests
 * (src/pages/eciperay/LegalDocumentPage.test.tsx and
 * src/widgets/proseDocument.test.tsx).
 *
 * Both files render the same built page, so they share one lazy
 * runtime loader and one render helper here instead of carrying
 * identical copies (#587 phase 2 — jscpd burn-down). Runtime imports
 * stay lazy (inside the loader) so the calling files' source-scan
 * tests still run and report when the build output is missing or
 * broken, instead of failing at import time.
 */
import type { ComponentType, ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

type LegalDocumentRuntime = Record<string, unknown> & {
  React: unknown;
  renderToString: (node: ReactNode) => string;
  TamaguiProvider: ComponentType<{
    config: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  VoiceProvider: ComponentType<{ voice: unknown; children?: ReactNode }>;
  fixtureVoice: unknown;
};

let runtimePromise: Promise<LegalDocumentRuntime> | undefined;
export function loadLegalDocumentRuntime(): Promise<LegalDocumentRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = (await import("react")) as unknown as { default: unknown };
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as unknown as {
      renderToString: (node: ReactNode) => string;
    };
    const { TamaguiProvider } = (await import("tamagui")) as unknown as {
      TamaguiProvider: LegalDocumentRuntime["TamaguiProvider"];
    };
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../dist/voice/index.js")) as Record<string, unknown>;
    const legalModule = (await import("../dist/pages/eciperay/LegalDocumentPage.js")) as Record<string, unknown>;
    const { LegalDocumentPage } = legalModule;
    return {
      React,
      renderToString,
      TamaguiProvider,
      ...dist,
      ...voiceFixtures,
      ...voiceModule,
      LegalDocumentPage,
    } as LegalDocumentRuntime;
  })();
  return runtimePromise;
}

export async function renderLegalDocumentToHtml(element: ReactNode): Promise<string> {
  const {
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
  } = await loadLegalDocumentRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>{element}</VoiceProvider>
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}
