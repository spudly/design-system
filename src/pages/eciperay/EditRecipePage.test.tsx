/**
 * Tests for EditRecipePage (#1032 tranche 9): the shell half
 * of Eciperay's edit-recipe screen — a plain function, called
 * directly with its element tree inspected, and SSR-rendered.
 *
 * The pins: the page is the BigFooterShell in content scroll
 * mode (no ScrollView of its own — the composed form's
 * ScrollRegion is the screen's single scroller, #547) around
 * a ScreenContainer holding the "Edit Recipe" heading before
 * the host's children, and the host's footer data crosses to
 * the shell unchanged.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/EditRecipePage.js")) as Record<
      string,
      unknown
    >;
    const shellModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<
      string,
      unknown
    >;
    return {
      EditRecipePage: pageModule.EditRecipePage,
      BigFooterShell: shellModule.BigFooterShell,
    };
  });
}

type PageComponent = (props: Record<string, unknown>) => { type: unknown; props: Record<string, unknown> };

void test("EditRecipePage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.EditRecipePage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /EditRecipePage/);
});

void test("the shell is BigFooterShell in content scroll mode, forwarding the footer unchanged", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.EditRecipePage as PageComponent;
  const footer = { note: "host footer sentinel" };
  const tree = Page({ footer, children: "form sentinel" });
  assert.equal(tree.type, runtime.BigFooterShell, "the page renders through the footer shell");
  assert.equal(tree.props.scrollMode, "content", "content mode: the shell owns no scroller (#547)");
  assert.equal(tree.props.footer, footer, "the host's footer data crosses unchanged");
  const container = tree.props.children as { type: unknown; props: Record<string, unknown> };
  assert.equal(container.type, runtime.ScreenContainer, "the content sits in the ScreenContainer");
});

void test("the heading renders before the host's children inside the container", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.EditRecipePage as PageComponent;
  const tree = Page({ children: "form sentinel" });
  const container = tree.props.children as { props: Record<string, unknown> };
  const children = container.props.children as { type: unknown; props: Record<string, unknown> }[];
  assert.ok(Array.isArray(children), "the container holds the heading and the children");
  assert.equal(children[0]?.type, runtime.Text, "the first element is the heading text");
  assert.equal(children[0]?.props.variant, "heading");
  assert.equal(children[0]?.props.children, "Edit Recipe");
  assert.equal(children[1], "form sentinel", "the host's content follows the heading");
});

void test("SSR: the heading and the composed content render", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.EditRecipePage as PageComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(
    React.createElement(Page, null, React.createElement("span", null, "Recipe form sentinel")),
  );
  const heading = html.indexOf("Edit Recipe");
  const form = html.indexOf("Recipe form sentinel");
  assert.ok(heading !== -1 && form !== -1 && heading < form, "the heading precedes the form content");
  const elements = findBehaviorElements(Page({ children: null }));
  assert.ok(elements.length > 0, "the page renders without a footer or content");
});
