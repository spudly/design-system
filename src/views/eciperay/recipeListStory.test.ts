/**
 * Tests for the recipe list story scaffolding (#1032
 * tranche 9): recipeTipStoryRows (the shared tip seed data),
 * useListStoryRows (the controlled-rows harness hook),
 * hostDragHandleProps (the host activator wrapping the DS
 * grip, #926), and the recipeListStories factory (the four
 * stories both list views share). Data and factory output
 * are asserted directly; the hook is driven through a probe
 * rendered with react-dom/server — SSR captures the initial
 * rows only, since state updates never re-render under the
 * server renderer.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadSsrCore } from "../../../test/ssrRuntime.js";
import { createDistModuleLoader } from "../../../test/contentFormWidgetsSsr.js";

type Row = { key: string; text?: string };
type ElementLike = {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
};
type StoryModule = {
  recipeTipStoryRows: { key: string; text: string }[];
  useListStoryRows: (initial: Row[]) => {
    rows: Row[];
    onRemove: (key: string) => void;
    onAdd: (makeRow: (key: string) => Row) => () => void;
    patchRow: (key: string, patch: Partial<Row>) => void;
  };
  hostDragHandleProps: (labelFor: (index: number) => string) => {
    renderDragHandle: (row: unknown, index: number, grip: unknown) => ElementLike;
  };
  recipeListStories: (
    seedRows: Row[],
    harness: (initial: Row[], hostDragHandle: boolean) => ElementLike,
    readOnly: ElementLike,
  ) => Record<string, { render: () => ElementLike }>;
};

const loadHelpers = createDistModuleLoader(
  "views/eciperay/recipeListStory",
  (mod) => mod as unknown as StoryModule,
);

void test("the story helpers load from their built module", async () => {
  const helpers = await loadHelpers();
  assert.ok(Array.isArray(helpers.recipeTipStoryRows), "the tip seed rows are data");
  assert.equal(typeof helpers.useListStoryRows, "function", "the rows hook is exported");
  assert.equal(
    typeof helpers.hostDragHandleProps,
    "function",
    "the activator props factory is exported",
  );
  assert.equal(typeof helpers.recipeListStories, "function", "the stories factory is exported");
});

void describe("recipeTipStoryRows", () => {
  void test("three seeded tips with unique keys and real text", async () => {
    const { recipeTipStoryRows } = await loadHelpers();
    assert.deepEqual(
      recipeTipStoryRows.map((row) => row.key),
      ["rest", "cream", "plates"],
      "the seed keys are the three established tips, in order",
    );
    assert.equal(
      new Set(recipeTipStoryRows.map((row) => row.key)).size,
      recipeTipStoryRows.length,
      "row keys are unique — the host's form state keys on them",
    );
    for (const row of recipeTipStoryRows) {
      assert.ok(row.text.length > 0, `tip ${row.key} carries text`);
      assert.ok(row.text.endsWith("."), `tip ${row.key} reads as a finished tip`);
    }
  });
});

void describe("useListStoryRows probe", () => {
  void test("the hook starts from the seed rows and exposes the add/remove/patch wiring", async () => {
    const { React, renderToString } = await loadSsrCore();
    const { useListStoryRows } = await loadHelpers();
    const seed = [
      { key: "a", text: "first" },
      { key: "b", text: "second" },
    ];
    let captured: ReturnType<StoryModule["useListStoryRows"]> | undefined;
    function Probe(): null {
      captured = useListStoryRows(seed);
      return null;
    }
    renderToString(React.createElement(Probe));
    if (captured === undefined) throw new Error("the probe did not render");
    assert.equal(captured.rows, seed, "the initial rows are the seed rows, untouched");
    assert.equal(typeof captured.onRemove, "function", "removal is wired");
    assert.equal(typeof captured.patchRow, "function", "patching is wired");
    const addRow = captured.onAdd((key) => ({ key, text: "added" }));
    assert.equal(typeof addRow, "function", "onAdd is curried: it returns the press handler");
  });
});

void describe("hostDragHandleProps", () => {
  void test("the activator wraps the DS grip in a button named for its row", async () => {
    const { React } = await loadSsrCore();
    const { hostDragHandleProps } = await loadHelpers();
    const grip = React.createElement("span", null, "GRIP");
    const { renderDragHandle } = hostDragHandleProps((index) => `Reorder row ${index + 1}`);
    const element = renderDragHandle({ key: "x" }, 2, grip);
    assert.equal(
      element.props.accessibilityLabel,
      "Reorder row 3",
      "the button is named by the caller's formatter",
    );
    assert.equal(element.props.variant, "secondary", "the activator is the secondary button");
    assert.equal(element.props.size, "sm", "the activator is the small button");
    assert.equal(
      element.props.children,
      grip,
      "the child is the DS-rendered grip itself, never a host visual",
    );
  });
});

void describe("recipeListStories", () => {
  void test("the factory builds the four shared stories, harnessing host-grip, bare-grip, and empty variants", async () => {
    const { React } = await loadSsrCore();
    const { recipeListStories } = await loadHelpers();
    const seed = [{ key: "a" }];
    const calls: { initial: Row[]; hostDragHandle: boolean; marker: string }[] = [];
    const harness = (initial: Row[], hostDragHandle: boolean) => {
      const marker = `story-${calls.length}`;
      calls.push({ initial, hostDragHandle, marker });
      return React.createElement("div", { "data-marker": marker }) as ElementLike;
    };
    const readOnly = React.createElement("div", { "data-marker": "read-only" }) as ElementLike;
    const stories = recipeListStories(seed, harness, readOnly);
    assert.deepEqual(
      Object.keys(stories),
      ["Default", "WithDefaultDragHandle", "Empty", "WithoutIntents"],
      "the four shared stories, in order",
    );
    assert.deepEqual(
      calls.map((c) => [c.initial === seed, c.hostDragHandle]),
      [
        [true, true],
        [true, false],
        [false, true],
      ],
      "Default harnesses the seed with host activators, WithDefaultDragHandle without, Empty with no rows",
    );
    assert.equal(calls[2].initial.length, 0, "the Empty story's harness receives no rows");

    const rendered = stories.Default.render();
    assert.equal(rendered.props.variant, "panel", "stories render inside the panel StoryFrame");
    assert.equal(
      (rendered.props.children as ElementLike).props["data-marker"],
      "story-0",
      "the frame wraps the harness element the factory built for Default",
    );
    const withoutIntents = stories.WithoutIntents.render();
    assert.equal(
      (withoutIntents.props.children as ElementLike).props["data-marker"],
      "read-only",
      "WithoutIntents renders the caller's read-only element untouched",
    );
  });
});
