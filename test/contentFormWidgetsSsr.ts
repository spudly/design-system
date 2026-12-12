/**
 * Shared SSR harness for the tranche-8 widgets tests (#1032):
 * widgets/content, widgets/form, widgets/overlays,
 * widgets/actions, and the loose widget modules.
 *
 * The loader factory and renderer are the tranche-6 core in
 * dataWidgetsSsr.ts (register the SVG stub, memoize a lazy
 * runtime picking components off the internal dist surface or
 * loading a built module directly, render to SSR HTML with the
 * style block stripped); this module re-exports them under this
 * tranche's names so each per-module test file stays focused on
 * its own assertions — the same split the other test/*Shared.ts
 * harnesses use.
 */
export {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  renderToHtmlWithVoice,
  type DataWidgetComponent as WidgetComponent,
} from "./dataWidgetsSsr.js";
