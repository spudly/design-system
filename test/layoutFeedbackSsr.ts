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
 *
 * It also re-exports the internal-dist loader and the source
 * reader every suite uses, and owns the element-tree walker the
 * skeleton-row suites share, so each per-module test file stays
 * thin: one import block from here, its own assertions only.
 */
import type { ReactElement, ReactNode } from "react";

export {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type DataWidgetComponent as LayoutFeedbackComponent,
} from "./dataWidgetsSsr.js";
export { loadInternalDist } from "./internalDist.js";
export { readCode } from "./sourceRead.js";

/** Element shape the layout/feedback tree walkers collect. */
export type LayoutFeedbackElement = ReactElement<
  Record<string, unknown> & { children?: ReactNode }
>;

/** Every element in a returned tree, flattened depth-first. */
export function collectElements(
  node: ReactNode,
  out: LayoutFeedbackElement[] = [],
): LayoutFeedbackElement[] {
  if (Array.isArray(node)) {
    for (const child of node as ReactNode[]) collectElements(child, out);
  } else if (node !== null && typeof node === "object" && "props" in node) {
    const el = node as LayoutFeedbackElement;
    out.push(el);
    collectElements(el.props.children, out);
  }
  return out;
}

/** Every element in a tree whose type is the given component. */
export function elementsOfType(
  tree: LayoutFeedbackElement[],
  type: unknown,
): LayoutFeedbackElement[] {
  return tree.filter((el) => el.type === type);
}

/** The `size` props of a tree's TextSkeleton bones, in render order. */
export function textBoneSizes(tree: LayoutFeedbackElement[], textSkeleton: unknown): unknown[] {
  return tree.filter((el) => el.type === textSkeleton).map((el) => el.props.size);
}
