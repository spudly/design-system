/**
 * Tests for the overlays StepDots (#1032 tranche 8): the
 * story-shared step-progress dots — one dot per step name
 * (only the count and order render, never the names), the
 * current step at full opacity and the rest dimmed to 0.35.
 * This is the StepOverlay stories' helper in
 * overlays/stepDots.tsx, distinct from the data module's
 * progressbar StepDots; it is loaded directly from dist.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/overlays/stepDots.tsx");

const loadStepDots = createDistModuleLoader<{ StepDots: WidgetComponent }>(
  "widgets/overlays/stepDots",
  (mod) => ({ StepDots: mod.StepDots as WidgetComponent }),
);

void test("StepDots ships in its built internal module", async () => {
  const { StepDots } = await loadStepDots();
  assert.equal(typeof StepDots, "function");
});

void test("one dot per step, keyed by name, with the current step at full opacity (source)", () => {
  assert.match(code, /steps\.map\(\(step, index\) =>/, "one dot is rendered per step entry");
  assert.match(code, /key=\{step\}/, "dots are keyed by their step name");
  assert.match(
    code,
    /opacity=\{index === stepIndex \? 1 : 0\.35\}/,
    "only the current step's dot is at full opacity",
  );
  assert.match(code, /width=\{tokens\.spacing\[2\]\}[\s\S]*?height=\{tokens\.spacing\[2\]\}/, "dots are fixed spacing-2 squares");
  assert.match(code, /borderRadius=\{tokens\.radii\.full\}/, "dots are fully rounded circles");
  assert.match(code, /backgroundColor="\$surface"/, "dots take the surface color");
  assert.match(code, /gap=\{tokens\.spacing\[2\]\} justifyContent="center"/, "the row centers its dots");
});

void describe("StepDots (overlays) SSR", () => {
  void test("renders the dot row without rendering the step names", async () => {
    const { StepDots } = await loadStepDots();
    const html = await renderToHtml(
      <StepDots steps={["Gather", "Mix", "Bake"]} stepIndex={1} />,
    );
    assert.ok(html.length > 0, "the dot row renders");
    for (const name of ["Gather", "Mix", "Bake"]) {
      assert.ok(!html.includes(name), `the step name ${name} is data only — never rendered`);
    }
  });

  void test("a single step renders its row", async () => {
    const { StepDots } = await loadStepDots();
    const html = await renderToHtml(<StepDots steps={["Only step"]} stepIndex={0} />);
    assert.ok(html.length > 0, "the single-dot row renders");
    assert.ok(!html.includes("Only step"), "the lone name is not rendered either");
  });
});
