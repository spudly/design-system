/** Shared harness for the per-module tests split from fieldBackground.test.tsx (#1103). */
import "./registerSvgStub.js";
import assert from "node:assert/strict";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

/**
 * Contract test for the field fill (#971; reworked 2026-12-03 to
 * behavioral tests per Stephen's send-back of PR #978).
 *
 * Stephen's ruling (2026-12-03, from the production sign-in
 * screenshot): text fields carry a background of their own —
 * white in light mode — instead of filling with $surface, the
 * exact token the auth pages paint, which made the Email and
 * Password fields read as transparent on the cream page. The
 * fill is the `fieldBackground` semantic role (the
 * footerBackground #857 precedent: a named role per theme,
 * consumed by the components, never a raw color).
 *
 * The contract:
 * 1. Every brand theme's light semantic fieldBackground is
 *    white (#ffffff), distinct from Warm Harvest's cream
 *    surface (#FBF4E8).
 * 2. The registered Tamagui themes carry the role: white in
 *    light, and in dark a fill visibly distinct from both the
 *    dark surface and the dark background.
 * 3. Behavioral (SSR render, #733 conversion style): the field
 *    family sharing the StyledInput pattern (TextField,
 *    TextAreaField, SearchField, SelectField, NumberStepper,
 *    AutocompletePicker's frame) RENDERS with that fill applied
 *    — white under the light theme, the dark gray step under
 *    the dark theme. No source reading: what is asserted is the
 *    generated CSS of the rendered output.
 *
 * Run against the built output: `npm run build` first (the
 * `test` script does both).
 */



export type BrandTheme = {
  semantic: { fieldBackground: string; surface: string };
};

export const dist = (await loadInternalDist()) as unknown as {
  baseTheme: BrandTheme;
  eciperayTheme: BrandTheme;
  memorizeTheme: BrandTheme;
  createTamaguiConfig: (theme: BrandTheme) => {
    themes: {
      light: { fieldBackground: { val: string } };
      dark: {
        fieldBackground: { val: string };
        surface: { val: string };
        background: { val: string };
      };
    };
  };
};

export const { baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } = dist;

export type TestComponent = (props: Record<string, unknown>) => ReactNode;

export const noop = () => null;

export function fieldElement(name: string, Field: TestComponent): ReactNode {
  switch (name) {
    case "SearchField": {
      return <Field value="" onChangeText={noop} />;
    }
    case "SelectField": {
      return <Field options={[{ label: "One", value: "one" }]} value="one" onValueChange={noop} />;
    }
    case "NumberStepper": {
      return <Field value={1} onChange={noop} />;
    }
    case "AutocompletePicker": {
      return (
        <Field
          searchText=""
          onSearchTextChange={noop}
          searchResults={[]}
          onSelectResult={noop}
          selectedItems={[]}
          onRemoveSelectedItem={noop}
        />
      );
    }
    default: {
      return <Field />;
    }
  }
}

export async function renderField(name: string, defaultTheme: string) {
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: ReactNode) => string;
  };
  const { TamaguiProvider } = (await import("tamagui")) as Record<string, TestComponent>;
  const { VoiceProvider } = (await import("../dist/voice/index.js")) as Record<
    string,
    TestComponent
  >;
  const { fixtureVoice } = (await import("../dist/voice/fixtures.js")) as {
    fixtureVoice: unknown;
  };
  const full = await loadInternalDist();
  const Field = full[name] as TestComponent;
  assert.ok(Field, `${name} must be exported from the internal dist`);
  return renderToString(
    <TamaguiProvider
      config={createTamaguiConfig(eciperayTheme)}
      defaultTheme={defaultTheme}
    >
      <VoiceProvider voice={fixtureVoice}>{fieldElement(name, Field)}</VoiceProvider>
    </TamaguiProvider>,
  );
}

/** Every background-color value in the rendered output's generated CSS. */
export function renderedBackgrounds(html: string): string[] {
  return [...html.matchAll(/background-color:([^;}]+)/g)].map((m) => (m[1] ?? "").trim());
}

export const FIELD_NAMES = [
  "TextField",
  "TextAreaField",
  "SearchField",
  "SelectField",
  "NumberStepper",
  "AutocompletePicker",
];

