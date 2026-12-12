/**
 * Tests for StepNavControls (#1032 tranche 9): the shared
 * step-navigation children (#587 phase 3) both cooking-mode
 * pages render — StepDots over the PrevNextNav bar, with the
 * back control omitted on the first step and Next disabled on
 * the last. The component is called directly and the two
 * elements in its fragment are inspected.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

type ChildElement = { type: unknown; props: Record<string, unknown> };
type FragmentElement = { props: { children: ChildElement[] } };

type ControlsRuntime = {
  StepNavControls: (props: Record<string, unknown>) => FragmentElement;
  StepDots: unknown;
  PrevNextNav: unknown;
};

let runtimePromise: Promise<ControlsRuntime> | undefined;
function loadRuntime(): Promise<ControlsRuntime> {
  runtimePromise ??= (async () => {
    const controls = (await import("../../../dist/pages/shared/StepNavControls.js")) as Record<
      string,
      unknown
    >;
    const dots = (await import("../../../dist/widgets/data/StepDots.js")) as Record<
      string,
      unknown
    >;
    const nav = (await import("../../../dist/widgets/actions/PrevNextNav.js")) as Record<
      string,
      unknown
    >;
    return {
      StepNavControls: controls.StepNavControls as ControlsRuntime["StepNavControls"],
      StepDots: dots.StepDots,
      PrevNextNav: nav.PrevNextNav,
    };
  })();
  return runtimePromise;
}

const onPrev = () => {};
const onNext = () => {};

function parts(tree: FragmentElement): [ChildElement, ChildElement] {
  const [dots, nav] = tree.props.children;
  assert.ok(dots && nav, "the fragment carries exactly the dots and the nav bar");
  return [dots, nav];
}

void test("the dots render above the prev/next bar, both fed count and activeIndex", async () => {
  const { StepNavControls, StepDots, PrevNextNav } = await loadRuntime();
  const [dots, nav] = parts(StepNavControls({ count: 5, activeIndex: 2, onPrev, onNext }));
  assert.equal(dots.type, StepDots, "the first child is the progress dots");
  assert.deepEqual(
    { count: dots.props.count, activeIndex: dots.props.activeIndex },
    { count: 5, activeIndex: 2 },
    "the dots receive the step geometry unchanged",
  );
  assert.equal(nav.type, PrevNextNav, "the second child is the prev/next bar");
  assert.equal(nav.props.backLabel, "← Back");
  assert.equal(nav.props.nextLabel, "Next →");
  assert.equal(nav.props.onNext, onNext, "the next handler passes through");
});

void test("the first step omits the back control entirely and leaves Next enabled", async () => {
  const { StepNavControls } = await loadRuntime();
  const [, nav] = parts(StepNavControls({ count: 4, activeIndex: 0, onPrev, onNext }));
  assert.ok(!("onBack" in nav.props), "no onBack prop at all on step one — the control is absent");
  assert.equal(nav.props.nextDisabled, false, "steps remain ahead, so Next stays enabled");
});

void test("a middle step wires onBack to onPrev; the last step disables Next only", async () => {
  const { StepNavControls } = await loadRuntime();
  const [, middle] = parts(StepNavControls({ count: 4, activeIndex: 1, onPrev, onNext }));
  assert.equal(middle.props.onBack, onPrev, "back on a middle step is the host's onPrev");
  assert.equal(middle.props.nextDisabled, false);
  const [, last] = parts(StepNavControls({ count: 4, activeIndex: 3, onPrev, onNext }));
  assert.equal(last.props.onBack, onPrev, "back is still offered on the last step");
  assert.equal(last.props.nextDisabled, true, "Next disables when activeIndex reaches count - 1");
});

void test("a single-step flow has no back control and a disabled Next", async () => {
  const { StepNavControls } = await loadRuntime();
  const [, nav] = parts(StepNavControls({ count: 1, activeIndex: 0, onPrev, onNext }));
  assert.ok(!("onBack" in nav.props));
  assert.equal(nav.props.nextDisabled, true, "the only step is also the last step");
});
