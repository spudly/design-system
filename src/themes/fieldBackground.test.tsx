/* eslint-disable test-colocation/exact-base-name -- multi-theme contract test: it pins the field-background contract across the themes and field widgets together, so no single sibling module is its subject; colocated in src/themes with the themes it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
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

const noop = () => null;

function fieldElement(name: string, Field: TestComponent): ReactNode {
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

async function renderField(name: string, defaultTheme: string) {
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: ReactNode) => string;
  };
  const { TamaguiProvider } = (await import("tamagui")) as Record<string, TestComponent>;
  const { VoiceProvider } = (await import("../../dist/voice/index.js")) as Record<
    string,
    TestComponent
  >;
  const { fixtureVoice } = (await import("../../dist/voice/fixtures.js")) as {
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

void test("SSR: the field family renders with the field fill in light mode (#971)", async () => {
  // Tamagui emits theme colors as CSS variables: the rendered
  // declaration is `background-color: var(--fieldBackground)`,
  // and the light theme defines that variable as white (pinned
  // by the contract tests above). Before #971 the same render
  // carried var(--surface) — the exact cream the auth pages
  // paint, so the fields read as transparent.
  // SelectField is the exception in FORM, not in value (#991):
  // its web control is a native <select>, which cannot take
  // Tamagui style props, so the component resolves the same
  // theme role to its concrete value inline — the rendered
  // declaration is that value (#ffffff in light), asserted
  // against the registered theme's fieldBackground.
  const lightFill = createTamaguiConfig(eciperayTheme).themes.light.fieldBackground.val;
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "light");
    const expected = name === "SelectField" ? lightFill : "var(--fieldBackground)";
    assert.ok(
      renderedBackgrounds(html).includes(expected),
      `${name} must render with the $fieldBackground fill in light mode (white per the theme contract) — not the page's $surface`,
    );
  }
});

void test("SSR: the field family renders with the field fill in dark mode (#971)", async () => {
  // Same rendered role; the dark theme defines the variable as
  // the distinct gray step pinned by the contract tests above.
  // SelectField carries that step's concrete value inline (#991,
  // see the light test).
  const darkFill = createTamaguiConfig(eciperayTheme).themes.dark.fieldBackground.val;
  for (const name of FIELD_NAMES) {
    const html = await renderField(name, "dark");
    const expected = name === "SelectField" ? darkFill : "var(--fieldBackground)";
    assert.ok(
      renderedBackgrounds(html).includes(expected),
      `${name} must render with the $fieldBackground fill in dark mode (the distinct dark step per the theme contract) — not the page's $surface`,
    );
  }
});
