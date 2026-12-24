/** Shared harness for the per-module tests split from formComponents.test.tsx (#1103). */
import "./registerSvgStub.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";
import { loadVoiceComponentRuntime, renderSsr, type VoiceComponentRuntime } from "./ssrRuntime.js";

/**
 * Form-component contracts for the #119 form set the three
 * form pages compose: the dedupe set (LabeledField,
 * LabeledGroup, FieldLabel, RevertAction, ChangedListBanner,
 * FormHeading), shipped once on main. (FormStack, the set's
 * form stack, was eliminated by #746 — forms compose a Col
 * at gap "m" directly.)
 *
 * The forms tranche's wider set was split by disposition in the
 * adoption rounds: FieldLabelBlock and StepperGroup composed
 * away into LabeledGroup and FormStack, while EqualColumns
 * is a genuine library component — it ships in the #119
 * extraction set and is pinned here alongside the dedupe set.
 * FormSubmit was removed in #478 (a logic-free wrapper whose
 * only effect was extra separation above the submit row).
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5:
 * - Every component's runtime export and its type-only Props
 *   export are asserted against the built dist (the `.d.ts`
 *   reads are built-artifact reads, not source reads).
 * - The per-component styling-prop / type-alias source scans
 *   were deleted: prop surface shape is enforced by the
 *   TypeScript build, not a test (Stephen, 2026-11-20).
 * - The owned-geometry source scans (label separations,
 *   FormStack rhythm, EqualColumns gutter, FormHeading
 *   separation, the banner's warning wash, the shared
 *   LabelRow wiring) were deleted: styled-component geometry
 *   is not observable from rendered output. The observable
 *   contracts survive as SSR checks below — the label element
 *   and its `for`, the named group, the error line under its
 *   field, the revert affordance's text, the banner offering
 *   its revert only when given one, and the heading's title
 *   and subtitle.
 * - FieldStack's absence is asserted on the built surface.
 * - The three-form-pages composition source scan was deleted:
 *   page composition is pinned by the pages' own tests, and
 *   this tranche does not read page source.
 */



const here = dirname(fileURLToPath(import.meta.url));
export const dist = await loadInternalDist();
// The Props type check reads the built dist type surface (a
// built artifact, not JS/TS source).
export const readDistTypes = (rel: string) => readFileSync(join(here, "..", rel), "utf8");
// Per-component built type modules (#1270): the widgets layer
// barrel (dist/widgets/index.d.ts) is gone, so each component's
// Props type is read from its own built module. RevertAction is
// a view since #470, so its module lives under dist/views;
// ChangedListBanner was a view from #470 until #698 tranche 4
// moved it to src/widgets (it owns its styling).
const DIST_TYPES_PATHS: Record<string, string> = {
  EqualColumns: "dist/widgets/form/EqualColumns.d.ts",
  FieldLabel: "dist/widgets/form/FieldLabel.d.ts",
  LabeledField: "dist/widgets/form/LabeledField.d.ts",
  LabeledGroup: "dist/widgets/form/LabeledGroup.d.ts",
  FormHeading: "dist/widgets/content/FormHeading.d.ts",
  ChangedListBanner: "dist/widgets/feedback/ChangedListBanner.d.ts",
  RevertAction: "dist/views/eciperay/RevertAction.d.ts",
};
export const distTypesPathOf = (name: string): string => {
  const path = DIST_TYPES_PATHS[name];
  if (!path) throw new Error(`no built per-component type module recorded for ${name}`);
  return path;
};
// Runtime imports are lazy (inside the SSR tests) so the
// export tests above still run and report when the build
// output is missing or broken, instead of the whole file
// failing at import time.
type TestComponent = (props: Record<string, unknown>) => ReactNode;
type TestRuntime = VoiceComponentRuntime<{
  LabeledField: TestComponent;
  TextField: TestComponent;
  FieldLabel: TestComponent;
  LabeledGroup: TestComponent;
  Text: TestComponent;
  RevertAction: TestComponent;
  ChangedListBanner: TestComponent;
  FormHeading: TestComponent;
  Col: TestComponent;
  EqualColumns: TestComponent;
}>;

let runtimePromise: Promise<TestRuntime> | undefined;
export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= loadVoiceComponentRuntime((dist) => ({
    LabeledField: dist.LabeledField as TestComponent,
    TextField: dist.TextField as TestComponent,
    FieldLabel: dist.FieldLabel as TestComponent,
    LabeledGroup: dist.LabeledGroup as TestComponent,
    Text: dist.Text as TestComponent,
    RevertAction: dist.RevertAction as TestComponent,
    ChangedListBanner: dist.ChangedListBanner as TestComponent,
    FormHeading: dist.FormHeading as TestComponent,
    Col: dist.Col as TestComponent,
    EqualColumns: dist.EqualColumns as TestComponent,
  }));
  return runtimePromise;
}
export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}
export async function renderWithVoice(element: ReactNode) {
  const { VoiceProvider, fixtureVoice } = await loadRuntime();
  return renderToHtml(<VoiceProvider voice={fixtureVoice}>{element}</VoiceProvider>);
}

