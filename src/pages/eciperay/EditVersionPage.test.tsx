/**
 * Contract test for EditVersionPage's optional edit-name field
 * (#964).
 *
 * The field is the entry point for eciperay #610's named edits:
 * the host supplies editName / onEditNameChange and threads the
 * value into RecipeVersionInput.changeSummary on save. It must
 * render only when the callback is supplied (hosts that pass
 * neither prop — and the not-editable state — see exactly the
 * pre-#964 page), carry the DS label, and state at the point of
 * entry that the name is for version history only.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";

type TestElement = { type: unknown; props: Record<string, unknown> };
type TestComponent = (props: Record<string, unknown>) => TestElement;
type TestRuntime = {
  React: {
    createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
  };
  renderToString: (element: unknown) => string;
  TamaguiProvider: unknown;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  VoiceProvider: unknown;
  fixtureVoice: unknown;
  EditVersionPage: TestComponent;
  TextField: unknown;
};

function findAllByType(node: unknown, type: unknown, out: TestElement[] = []): TestElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByType(child, type, out);
    return out;
  }
  const element = node as TestElement;
  if (element.type === type) out.push(element);
  findAllByType(element.props.children, type, out);
  return out;
}

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as unknown as TestRuntime["React"];
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
    const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
    const pages = (await import("../../../dist/pages/eciperay/EditVersionPage.js")) as Record<string, unknown>;
    const textField = (await import("../../../dist/widgets/form/TextField.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: voiceModule.VoiceProvider,
      fixtureVoice: voiceFixtures.fixtureVoice,
      EditVersionPage: pages.EditVersionPage as TestComponent,
      TextField: textField.TextField,
    };
  })();
  return runtimePromise;
}

void test("no edit-name field when the host supplies no callback (#964)", async () => {
  const { EditVersionPage, TextField } = await loadRuntime();
  const tree = EditVersionPage({ versionNumber: 2, editName: "Ignored name" });
  assert.equal(findAllByType(tree, TextField).length, 0, "value alone never turns the field on");
});

void test("edit-name field renders controlled by the host props when the callback is supplied (#964)", async () => {
  const { EditVersionPage, TextField } = await loadRuntime();
  const seen: string[] = [];
  const onEditNameChange = (value: string) => {
    seen.push(value);
  };
  const tree = EditVersionPage({ versionNumber: 2, editName: "Less sugar", onEditNameChange });
  const fields = findAllByType(tree, TextField);
  assert.equal(fields.length, 1, "exactly one edit-name field");
  assert.equal(fields[0].props.label, "Edit name (optional)");
  assert.equal(fields[0].props.value, "Less sugar");
  (fields[0].props.onChangeText as (value: string) => void)("Less sugar, more citrus");
  assert.deepEqual(seen, ["Less sugar, more citrus"], "typing calls the host callback with the new value");
});

void test("the not-editable state renders no edit-name field even when the props are supplied (#964)", async () => {
  const { EditVersionPage, TextField } = await loadRuntime();
  const tree = EditVersionPage({
    versionNumber: 1,
    notEditable: true,
    editName: "Less sugar",
    onEditNameChange: () => { /* noop */ },
  });
  assert.equal(findAllByType(tree, TextField).length, 0, "a locked version's form never mounts");
});

void test("the rendered field states the name is for version history only (#964)", async () => {
  const {
    React,
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
    EditVersionPage,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    React.createElement(
      TamaguiProvider,
      { config },
      React.createElement(
        VoiceProvider,
        { voice: fixtureVoice },
        React.createElement(EditVersionPage, {
          versionNumber: 2,
          editName: "",
          onEditNameChange: () => { /* noop */ },
        }),
      ),
    ),
  );
  assert.match(html, /Edit name \(optional\)/, "the field's label renders");
  assert.match(
    html,
    /For version history only/,
    "the hint states the name is internal / version-tracking only",
  );
});
