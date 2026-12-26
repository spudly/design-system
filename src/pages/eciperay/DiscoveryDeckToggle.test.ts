/**
 * Contract + behavior tests for DiscoveryDeckToggle (#1312):
 * the deck's entry affordance ships from its built module,
 * renders a labeled DS Button, and its press reports onOpen.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { findBehaviorElements } from "../../../test/elementTree.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const toggleModule =
      (await import("../../../dist/pages/eciperay/DiscoveryDeckToggle.js")) as Record<
        string,
        unknown
      >;
    return { DiscoveryDeckToggle: toggleModule.DiscoveryDeckToggle };
  });
}

await test("DiscoveryDeckToggle is exported from its built module (#1312)", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.DiscoveryDeckToggle, "function");
  const types = readRepoFile("dist/pages/eciperay/DiscoveryDeckToggle.d.ts");
  assert.match(types, /DiscoveryDeckToggle/);
  assert.match(types, /DiscoveryDeckToggleProps/);
});

await test("DiscoveryDeckToggle renders a labeled button whose press reports onOpen (#1312)", async () => {
  const runtime = await loadRuntime();
  const toggle = runtime.DiscoveryDeckToggle as (props: Record<string, unknown>) => unknown;
  let opens = 0;
  const tree = toggle({
    label: "Swipe deck",
    onOpen: () => {
      opens += 1;
    },
  });
  const button = findBehaviorElements(tree).find(
    (element) =>
      element.type === runtime.Button && element.props.accessibilityLabel === "Swipe deck",
  );
  assert.ok(button, 'a button named "Swipe deck" renders');
  (button.props.onPress as () => void)();
  assert.equal(opens, 1);
});
