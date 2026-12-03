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
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

type BrandTheme = {
  semantic: { fieldBackground: string; surface: string };
};

const dist = (await loadInternalDist()) as unknown as {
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

const { baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } = dist;

void test("every brand theme's light field fill is white (#971)", () => {
  for (const theme of [baseTheme, eciperayTheme, memorizeTheme]) {
    assert.equal(theme.semantic.fieldBackground, "#ffffff");
  }
  assert.notEqual(
    eciperayTheme.semantic.fieldBackground,
    eciperayTheme.semantic.surface,
    "the field fill must differ from the Warm Harvest cream the auth pages paint",
  );
});

void test("the registered themes carry the field fill in both modes (#971)", () => {
  const config = createTamaguiConfig(eciperayTheme);
  assert.equal(config.themes.light.fieldBackground.val, "#ffffff");
  const dark = config.themes.dark;
  assert.notEqual(dark.fieldBackground.val, dark.surface.val, "dark fill distinct from surface");
  assert.notEqual(
    dark.fieldBackground.val,
    dark.background.val,
    "dark fill distinct from background",
  );
});

type TestComponent = (props: Record<string, unknown>) => ReactNode;

type Runtime = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: import("react").ComponentType<{
    config?: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  VoiceProvider: import("react").ComponentType<{ voice?: unknown; children?: ReactNode }>;
  fixtureVoice: unknown;
  fields: Record<string, TestComponent>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const tamaguiModule: Record<string, unknown> = await import("tamagui");
    const voiceFixtures = (await import("../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const voiceModule = (await import("../../dist/voice/index.js")) as Record<string, unknown>;
    const full = (await loadInternalDist()) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as Runtime["TamaguiProvider"],
      VoiceProvider: voiceModule.VoiceProvider as Runtime["VoiceProvider"],
      fixtureVoice: voiceFixtures.fixtureVoice,
      fields: {
        TextField: full.TextField as TestComponent,
        TextAreaField: full.TextAreaField as TestComponent,
        SearchField: full.SearchField as TestComponent,
        SelectField: full.SelectField as TestComponent,
        NumberStepper: full.NumberStepper as TestComponent,
        AutocompletePicker: full.AutocompletePicker as TestComponent,
      },
    };
  })();
  return runtimePromise;
}

const noop = () => null;

function fieldElement(name: string, Field: TestComponent): ReactNode {
  switch (name) {
    case "SearchField":
      return <Field value="" onChangeText={noop} />;
    case "SelectField":
      return <Field options={[{ label: "One", value: "one" }]} value="one" onValueChange={noop} />;
    case "NumberStepper":
      return <Field value={1} onChange={noop} />;
    case "AutocompletePicker":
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
    default:
      return <Field />;
  }
}

async function renderField(name: string, defaultTheme: string) {
  const { renderToString, TamaguiProvider, VoiceProvider, fixtureVoice, fields } =
    await loadRuntime();
  const Field = fields[name];
  assert.ok(Field, `${name} must be exported from the internal dist`);
  const config = createTamaguiConfig(eciperayTheme);
  return renderToString(
    <TamaguiProvider config={config} defaultTheme={defaultTheme}>
      <VoiceProvider voice={fixtureVoice}>{fieldElement(name, Field)}</VoiceProvider>
    </TamaguiProvider>,
  );
}

/** Every background-color value in the rendered output's generated CSS. */
function renderedBackgrounds(html: string): string[] {
  return [...html.matchAll(/background-color:([^;}]+)/g)].map((m) => (m[1] ?? "").trim());
}

const FIELD_NAMES = [
  "TextField",
  "TextAreaField",
  "SearchField",
  "SelectField",
  "NumberStepper",
  "AutocompletePicker",
];

void test("SSR: the field family renders with the white field fill in light mode (#971)", async () => {
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "light");
    assert.ok(
      renderedBackgrounds(html).includes("#ffffff"),
      `${name} must render with the white $fieldBackground fill in light mode — the fields filled with $surface before #971, the exact cream the auth pages paint, so they read as transparent`,
    );
  }
});

void test("SSR: the field family renders with the distinct dark field fill in dark mode (#971)", async () => {
  const darkFill = createTamaguiConfig(eciperayTheme).themes.dark.fieldBackground.val;
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "dark");
    assert.ok(
      renderedBackgrounds(html).includes(darkFill),
      `${name} must render with the dark $fieldBackground fill (${darkFill}) in dark mode, distinct from the dark surface and background`,
    );
  }
});
