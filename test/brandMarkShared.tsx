/** Shared harness for the per-module tests split from brandMark.test.tsx (#1103). */
import "./registerSvgStub.js";
import type { ReactNode } from "react";

import { readCode as codeOf } from "./sourceRead.js";
import { loadDistSsrRuntime, renderSsr, type TypedSsrRuntime } from "./ssrRuntime.js";

/**
 * Contract tests for the graphic brand mark (#726): the DS-owned
 * mark the header brand path (BrandLink, as composed by AppTopBar
 * and AppShellPage) and BigFooter render for a brand that has
 * one, selected by NAME as data — never by a host-supplied
 * element (Stephen's 2026-11-19 logos ruling).
 *
 * The pins: (a) the mark renders for the Eciperay identity — the
 * DS's own artwork, the "Ecipe-ray" mark Stephen picked under
 * #861 (round 3, concept 2, 2026-11-25), traced from the
 * concept's measured geometry; (b) no mark (and
 * no empty slot) for a brand that names none — Memorize renders
 * its wordmark exactly as before; (c) the brand link's
 * accessible name is unchanged — the mark is decorative and the
 * anchor's name stays the brand label, on a real anchor carrying
 * the href (Stephen's link-naming rule).
 *
 * Source scans, like this repo's other contract tests, plus SSR
 * of the link form. The SSR runs through the react-native-svg
 * stub (see test/registerSvgStub.ts), which renders SVG elements
 * inert — so the mark's presence is pinned on its source and on
 * the surfaces' source, and the SSR pins the link contract
 * around it.
 */



export const brandMark = codeOf("src/icons/BrandMark.tsx");
export const brandLink = codeOf("src/widgets/actions/BrandLink.tsx");
export const topBar = codeOf("src/widgets/layout/AppTopBar.tsx");
export const shellPage = codeOf("src/pages/eciperay/AppShellPage.tsx");
export const footer = codeOf("src/widgets/content/BigFooter.tsx");

export type BrandLinkProps = { label: string; href: string; mark?: "eciperay" | "memorize" };

export type Runtime = TypedSsrRuntime<{
  BrandLink: import("react").ComponentType<BrandLinkProps>;
}>;

export let runtimePromise: Promise<Runtime> | undefined;
export function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadDistSsrRuntime((dist) => ({
    BrandLink: dist.BrandLink as Runtime["BrandLink"],
  }));
  return runtimePromise;
}

export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

