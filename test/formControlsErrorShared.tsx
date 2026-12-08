/** Shared harness for the per-module tests split from FormControlsError.test.tsx (#1103). */
import "./registerSvgStub.js";
import assert from "node:assert/strict";

import type { ComponentType, ReactNode } from "react";

import { loadVoiceComponentRuntime, renderSsr, type VoiceComponentRuntime } from "./ssrRuntime.js";

/**
 * Behavioral tests for the uniform form-control error treatment
 * (#804): every form control renders its `error` through the
 * shared FieldError — an Alert at error severity, whose
 * `role="alert"` is the one announcement pattern — with the
 * control wired to it via `aria-describedby` at `${id}-error`
 * and `aria-invalid` where the control carries those semantics.
 *
 * Behavioral / rendered-output style (per the #733 direction —
 * no source scans): the tests render the built widgets through
 * SSR and pin what a user and assistive technology actually get,
 * on a representative set: a migrated control (TextField), and
 * controls that gained `error` in #804 (SearchField, Switch,
 * NumberStepper, StarRatingInput, CheckboxSelectList,
 * PresetValueSelector, AutocompletePicker).
 */



export type TestComponent = ComponentType<Record<string, unknown>>;
export type TestRuntime = VoiceComponentRuntime<{
  TextField: TestComponent;
  SearchField: TestComponent;
  Switch: TestComponent;
  NumberStepper: TestComponent;
  StarRatingInput: TestComponent;
  CheckboxSelectList: TestComponent;
  PresetValueSelector: TestComponent;
  AutocompletePicker: TestComponent;
}>;

export let runtimePromise: Promise<TestRuntime> | undefined;
export function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= loadVoiceComponentRuntime((dist) => ({
    TextField: dist.TextField as TestComponent,
    SearchField: dist.SearchField as TestComponent,
    Switch: dist.Switch as TestComponent,
    NumberStepper: dist.NumberStepper as TestComponent,
    StarRatingInput: dist.StarRatingInput as TestComponent,
    CheckboxSelectList: dist.CheckboxSelectList as TestComponent,
    PresetValueSelector: dist.PresetValueSelector as TestComponent,
    AutocompletePicker: dist.AutocompletePicker as TestComponent,
  }));
  return runtimePromise;
}

export async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
}

export function assertAlertError(html: string, errorText: string, context: string) {
  assert.ok(html.includes(errorText), `${context}: the error text renders`);
  assert.ok(
    html.includes('role="alert"'),
    `${context}: the error renders inside an Alert (role="alert" announces it)`,
  );
}

