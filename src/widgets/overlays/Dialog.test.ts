/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract tests for Dialog's modal layering (#391/#394) and
 * focus behavior (#385).
 *
 * Converted from source scans to runtime checks in #981: what
 * remains is what the built output can prove — Dialog is
 * exported from the built internal components barrel, the
 * modal registry stays off every export surface, and the
 * registry's arbitration itself is driven behaviorally
 * against the built registry module (the token-identity break
 * CodeRabbit caught on PR #398 passes every source pin and
 * fails here, which is why these behavioral pins exist).
 *
 * Deleted: the focus-containment (#391) and focus-restore
 * (#385) source scans, and the registry/Dialog/StepOverlay
 * wiring source scans in dialogModalRegistry. The containment
 * and restore mechanisms are DOM-event behavior — capture-phase
 * keydown/focusin listeners, tabbability walks, deferred
 * retries — with no observable equivalent in this repo's SSR
 * harness (there is no DOM here to dispatch events into), and
 * the registry wiring's observable consequence is exactly the
 * arbitration the behavioral tests below pin. The mechanisms
 * remain specified in the Dialog source's own comments and
 * the #385/#391/#394 issue history.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

void describe("dialogFocusContainment", () => {
  void test("Dialog is exported from its built per-component module", async () => {
    const dist = (await import("../../../dist/widgets/overlays/Dialog.js")) as Record<string, unknown>;
    assert.equal(
      typeof dist.Dialog,
      "function",
      "Dialog must be exported from the internal components barrel",
    );
  });
});

void describe("dialogFocusRestore", () => {
  void test("Dialog is exported from its built per-component module", async () => {
    const dist = (await import("../../../dist/widgets/overlays/Dialog.js")) as Record<string, unknown>;
    assert.equal(
      typeof dist.Dialog,
      "function",
      "Dialog must be exported from the internal components barrel",
    );
  });
});

/** The built modal-registry surface the behavioral tests below drive. */
type ModalLayerHandle = object;
type ModalRegistryRuntime = {
  registerModalLayer: (token: symbol, parentToken: symbol | null) => ModalLayerHandle;
  unregisterModalLayer: (layer: ModalLayerHandle) => void;
  isActiveModalLayer: (layer: ModalLayerHandle) => boolean;
  isAboveModalLayer: (layer: ModalLayerHandle, other: ModalLayerHandle) => boolean;
};

const loadRegistry = async (): Promise<ModalRegistryRuntime> => {
  const raw = (await import("../../../dist/widgets/modalRegistry.js")) as Record<string, unknown>;
  return {
    registerModalLayer: raw.registerModalLayer as ModalRegistryRuntime["registerModalLayer"],
    unregisterModalLayer: raw.unregisterModalLayer as ModalRegistryRuntime["unregisterModalLayer"],
    isActiveModalLayer: raw.isActiveModalLayer as ModalRegistryRuntime["isActiveModalLayer"],
    isAboveModalLayer: raw.isAboveModalLayer as ModalRegistryRuntime["isAboveModalLayer"],
  };
};

void describe("dialogModalRegistry", () => {
  void test("the modal registry is internal — not exported from any built widget module (#394)", async () => {
    const { loadWidgetsDist } = await import("../../../test/widgetsDist.js");
    const dist = await loadWidgetsDist();
    assert.equal("registerModalLayer" in dist, false, "the registry must not be public API");
    assert.equal("ModalLayerContext" in dist, false, "the layer context must not be public API");
    assert.equal("isActiveModalLayer" in dist, false, "arbitration must not be public API");
  });

  // Behavioral pins against the built registry module: the
  // arbitration itself — ancestry recorded from composition
  // puts a layer presented from within another above it
  // regardless of registration order or presentation stamps,
  // and unrelated layers stack in presentation order; focus
  // is never consulted.
  void test("registry behavior: simultaneously-open nested layers — the inner layer is active (#394 case 1)", async () => {
    const registry = await loadRegistry();
    const parentToken = Symbol("parent");
    const childToken = Symbol("child");
    // Child effects run before parent effects on a simultaneous
    // mount, so the child registers FIRST; ancestry must still
    // put it above the parent.
    const child = registry.registerModalLayer(childToken, parentToken);
    const parent = registry.registerModalLayer(parentToken, null);
    try {
      assert.equal(registry.isActiveModalLayer(child), true);
      assert.equal(registry.isActiveModalLayer(parent), false);
    } finally {
      registry.unregisterModalLayer(child);
      registry.unregisterModalLayer(parent);
    }
    // Registered in the opposite order (the child opened after
    // the parent), the child is still the active layer.
    const parent2 = registry.registerModalLayer(parentToken, null);
    const child2 = registry.registerModalLayer(childToken, parentToken);
    try {
      assert.equal(registry.isActiveModalLayer(child2), true);
      assert.equal(registry.isActiveModalLayer(parent2), false);
      // Once the child layer goes away, the parent is active again.
      registry.unregisterModalLayer(child2);
      assert.equal(registry.isActiveModalLayer(parent2), true);
    } finally {
      registry.unregisterModalLayer(child2);
      registry.unregisterModalLayer(parent2);
    }
  });

  void test("registry behavior: a Dialog inside a StepOverlay is above it; a covering StepOverlay is above a Dialog (#394 cases A and B)", async () => {
    const registry = await loadRegistry();
    const overlayToken = Symbol("overlay");
    const dialogToken = Symbol("dialog");
    // Case A: the Dialog is composed inside the overlay and
    // registers before the overlay's own registration (child
    // effects first) — ancestry puts the Dialog on top.
    const dialog = registry.registerModalLayer(dialogToken, overlayToken);
    const overlay = registry.registerModalLayer(overlayToken, null);
    try {
      assert.equal(registry.isActiveModalLayer(dialog), true);
      assert.equal(registry.isActiveModalLayer(overlay), false);
    } finally {
      registry.unregisterModalLayer(dialog);
      registry.unregisterModalLayer(overlay);
    }
    // Case B: an unrelated overlay presented after an open
    // Dialog covers it — presentation order decides, wherever
    // focus rests.
    const dialog2 = registry.registerModalLayer(dialogToken, null);
    const overlay2 = registry.registerModalLayer(overlayToken, null);
    try {
      assert.equal(registry.isActiveModalLayer(overlay2), true);
      assert.equal(registry.isActiveModalLayer(dialog2), false);
    } finally {
      registry.unregisterModalLayer(dialog2);
      registry.unregisterModalLayer(overlay2);
    }
  });

  void test("registry behavior: a re-presented ancestor cannot cycle the stacking order (CodeRabbit, PR #398)", async () => {
    const registry = await loadRegistry();
    const parentToken = Symbol("parent");
    const childToken = Symbol("child");
    const unrelatedToken = Symbol("unrelated");
    // The descendant registers first (child effects before the
    // parent's own registration), an unrelated layer is
    // presented next, and the ancestor is (re)presented last
    // with the freshest stamp — the registration sequence a
    // parent Dialog's close-and-reopen produces while a nested
    // layer stays registered. Pairwise ancestry-then-stamps
    // ordered these three in a cycle (descendant above ancestor
    // by ancestry, ancestor above unrelated by stamp, unrelated
    // above descendant by stamp) in which NO layer is active
    // and every containment stands down; the presentation-path
    // order is total, so exactly one layer — the descendant —
    // is active.
    const child = registry.registerModalLayer(childToken, parentToken);
    const unrelated = registry.registerModalLayer(unrelatedToken, null);
    const parent = registry.registerModalLayer(parentToken, null);
    try {
      assert.equal(registry.isAboveModalLayer(child, parent), true);
      assert.equal(registry.isAboveModalLayer(parent, unrelated), true);
      assert.equal(registry.isAboveModalLayer(child, unrelated), true);
      assert.equal(registry.isAboveModalLayer(parent, child), false);
      assert.equal(registry.isAboveModalLayer(unrelated, parent), false);
      assert.equal(registry.isAboveModalLayer(unrelated, child), false);
      assert.equal(registry.isActiveModalLayer(child), true);
      assert.equal(registry.isActiveModalLayer(parent), false);
      assert.equal(registry.isActiveModalLayer(unrelated), false);
      // Once the descendant goes away, the re-presented
      // ancestor is the active layer.
      registry.unregisterModalLayer(child);
      assert.equal(registry.isActiveModalLayer(parent), true);
      assert.equal(registry.isActiveModalLayer(unrelated), false);
    } finally {
      registry.unregisterModalLayer(child);
      registry.unregisterModalLayer(unrelated);
      registry.unregisterModalLayer(parent);
    }
  });
});
