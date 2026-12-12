/**
 * Shared SSR harness for the widgets/layout and widgets/feedback
 * per-module tests (#1032 tranche 7).
 *
 * The generic core (SVG stub registration, the memoized SSR
 * loaders, and the style-stripping renderer) already lives in
 * test/dataWidgetsSsr.ts, shared by the tranche-6 suites; this
 * module re-exports it under this tranche's names so the layout
 * and feedback suites carry the same one-line header instead of
 * copy-pasting the boilerplate (the jscpd duplication threshold
 * is what produced the shared harness in the first place).
 */
export {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type DataWidgetComponent as LayoutFeedbackComponent,
} from "./dataWidgetsSsr.js";
