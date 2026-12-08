/** Shared harness for the per-module tests split from publicFrameComponents.test.tsx (#1103). */
import "./registerSvgStub.js";
import type { ReactNode } from "react";

import { readCode } from "./sourceRead.js";
import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

/**
 * Contract test for the surviving public chrome components
 * (spudly/design-system#119, trimmed by #473): BrandLink and
 * BigFooter — the pieces the public pages still compose after
 * #473 retired PublicFrameLayout, PublicFrameHeader, and the
 * PublicPageFrame page (LegalDocumentPage now renders its
 * header row directly from BrandLink + TextLink, and every
 * public page renders BigFooter through BigFooterShell).
 *
 * The pins hold the chrome's design where it now lives: the
 * wordmark's brand treatment on a real anchor (BrandLink takes
 * an href, never a press callback — Stephen's ruling on PR
 * #311), and the footer's caller-data treatments.
 */



export const brandLink = readCode("src/widgets/actions/BrandLink.tsx");
export const footer = readCode("src/widgets/content/BigFooter.tsx");
export type BrandLinkComponent = import("react").ComponentType<{ label: string; href: string }>;
export type BigFooterDataLike = {
  brand: { label: string; href: string };
  columns: { title: string; links: { label: string; href: string }[] }[];
  storeLinks: never[];
  socialLinks: never[];
};
export type BigFooterComponent = import("react").ComponentType<{ footer: BigFooterDataLike }>;
export type ProviderComponent = import("react").ComponentType<{
  config?: unknown;
  defaultTheme?: string;
  children?: ReactNode;
}>;
export type Runtime = {
  React: (typeof import("react"))["default"];
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: ProviderComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  BrandLink: BrandLinkComponent;
  BigFooter: BigFooterComponent;
};
export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const { BigFooter }: Record<string, unknown> =
      (await import("../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as ProviderComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      BrandLink: dist.BrandLink as BrandLinkComponent,
      BigFooter: BigFooter as BigFooterComponent,
    };
  })();
  return runtimePromise;
}
export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

