/**
 * Tests for the modal registry (#1032 tranche 8; the registry
 * itself is #394): layers are stamped in presentation order,
 * ancestry extends a layer's presentation path so a layer
 * presented from within another always sorts above it, exactly
 * one registered layer is active, and unregistering restores
 * the layer below. The registry is module state, so every test
 * unregisters the layers it creates.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  ModalLayerContext,
  isAboveModalLayer,
  isActiveModalLayer,
  registerModalLayer,
  registeredModalFrames,
  registeredModalRoots,
  unregisterModalLayer,
  type ModalLayer,
} from "./modalRegistry.js";

function layer(parent: ModalLayer | null = null): ModalLayer {
  return registerModalLayer(Symbol("layer"), parent ? parent.token : null);
}

void describe("modalRegistry", () => {
  void test("registration mints a layer carrying its token, parent, and empty roots", () => {
    const token = Symbol("dialog");
    const registered = registerModalLayer(token, null);
    try {
      assert.equal(registered.token, token, "the layer carries the PROVIDED token, not a fresh one");
      assert.equal(registered.parentToken, null);
      assert.equal(registered.root, null);
      assert.equal(registered.frame, null);
      assert.ok(registered.presentedAt > 0, "the layer is stamped at presentation");
    } finally {
      unregisterModalLayer(registered);
    }
  });

  void test("presentation stamps increase monotonically across registrations", () => {
    const first = layer();
    const second = layer();
    try {
      assert.ok(second.presentedAt > first.presentedAt, "a later presentation stamps higher");
    } finally {
      unregisterModalLayer(first);
      unregisterModalLayer(second);
    }
  });

  void test("the most recently presented unrelated layer is the active one", () => {
    const bottom = layer();
    const top = layer();
    try {
      assert.equal(isAboveModalLayer(top, bottom), true);
      assert.equal(isAboveModalLayer(bottom, top), false);
      assert.equal(isActiveModalLayer(top), true);
      assert.equal(isActiveModalLayer(bottom), false, "the covered layer stands down");
    } finally {
      unregisterModalLayer(bottom);
      unregisterModalLayer(top);
    }
  });

  void test("a layer is never above itself, and a lone layer is active", () => {
    const only = layer();
    try {
      assert.equal(isAboveModalLayer(only, only), false);
      assert.equal(isActiveModalLayer(only), true);
    } finally {
      unregisterModalLayer(only);
    }
  });

  void test("a layer presented from within another sorts above its ancestor", () => {
    const parent = layer();
    const child = layer(parent);
    const unrelated = layer();
    try {
      assert.equal(isAboveModalLayer(child, parent), true, "ancestry beats registration order");
      assert.equal(isAboveModalLayer(parent, child), false);
      // The unrelated layer was presented last, so it covers
      // both — and the order stays total: exactly one active.
      assert.equal(isActiveModalLayer(unrelated), true);
      assert.equal(isActiveModalLayer(child), false);
      assert.equal(isActiveModalLayer(parent), false);
    } finally {
      unregisterModalLayer(parent);
      unregisterModalLayer(child);
      unregisterModalLayer(unrelated);
    }
  });

  void test("unregistering the top layer reactivates the layer below; a repeat unregister is a no-op", () => {
    const bottom = layer();
    const top = layer();
    try {
      unregisterModalLayer(top);
      assert.equal(isActiveModalLayer(bottom), true, "the uncovered layer governs again");
      unregisterModalLayer(top);
      assert.equal(isActiveModalLayer(bottom), true, "unregistering a gone layer changes nothing");
    } finally {
      unregisterModalLayer(bottom);
      unregisterModalLayer(top);
    }
  });

  void test("registered roots and frames collect only the layers that have them synced", () => {
    const withRoot = layer();
    const bare = layer();
    const root = { kind: "root" } as unknown as Element;
    const frame = { kind: "frame" } as unknown as Element;
    try {
      withRoot.root = root;
      withRoot.frame = frame;
      assert.ok(registeredModalRoots().has(root), "a synced root is reported");
      assert.ok(registeredModalFrames().has(frame), "a synced frame is reported");
      assert.equal(registeredModalRoots().size >= 1, true);
      unregisterModalLayer(withRoot);
      assert.ok(!registeredModalRoots().has(root), "an unregistered layer's root leaves the set");
      assert.ok(!registeredModalFrames().has(frame), "an unregistered layer's frame leaves the set");
    } finally {
      unregisterModalLayer(withRoot);
      unregisterModalLayer(bare);
    }
  });

  void test("ModalLayerContext is a React context carrying the layer token", () => {
    assert.equal(typeof ModalLayerContext, "object");
    assert.equal(
      typeof (ModalLayerContext as { Provider?: unknown }).Provider,
      "object",
      "the context provides its token to children",
    );
  });
});
