import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import { readCode as codeOf } from "../../../test/sourceRead.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  Tabs: TestComponent;
};

function assertNoDanglingAriaControls(html: string) {
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the matchAll pattern
  const controls = [...html.matchAll(/ aria-controls="([^"]+)"/g)].map((match) => match[1]!);
  for (const target of controls) {
    assert.ok(ids.has(target), `aria-controls="${target}" resolves to a rendered element`);
  }
  return controls;
}

function typeBlock(source: string, name: string): string {
  const match = new RegExp(String.raw`type ${name} = \{([\s\S]*?)\n\};`).exec(source);
  assert.ok(match, `${name} type block found`);
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the regex
  return match[1]!;
}

void describe("tabsAriaControls", () => {
  void test("source: the button variant suppresses the primitive's dangling aria-controls", () => {
    const tabs = codeOf("src/widgets/actions/Tabs.tsx");
    assert.match(
      tabs,
      /"aria-controls": undefined/,
      "StyledTab is rendered with aria-controls explicitly suppressed (#454)",
    );
  });

  // Runtime imports are lazy, like the tabsIcon block in this file, so the
  // source scans still report when the build output is missing.
  let runtimePromise: Promise<Runtime> | undefined;
  function loadRuntime(): Promise<Runtime> {
    runtimePromise ??= (async () => {
      const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
      return {
        React,
        renderToString,
        TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
        baseTheme: dist.baseTheme,
        Tabs: dist.Tabs as TestComponent,
      };
    })();
    return runtimePromise;
  }
  async function renderToHtml(element: ReactNode): Promise<string> {
    return renderSsr(element, { stripStyle: true });
  }
  void test("SSR: button-variant tabs emit no dangling aria-controls", async () => {
    const { Tabs } = await loadRuntime();
    const html = await renderToHtml(
      <Tabs
        tabs={[
          {
            value: "overview",
            label: "Overview",
          },
          {
            value: "ingredients",
            label: "Ingredients",
          },
        ]}
        value="overview"
        onValueChange={() => {
          /* noop */
        }}
        label="Recipe sections"
      />,
    );
    assert.match(html, /role="tablist"/);
    assert.match(html, /role="tab"/, "the triggers keep their tab semantics");
    assert.equal(
      assertNoDanglingAriaControls(html).length,
      0,
      "no panel is rendered, so no aria-controls is emitted",
    );
  });
  void test("SSR: link-variant tabs emit no aria-controls either", async () => {
    const { Tabs } = await loadRuntime();
    const html = await renderToHtml(
      <Tabs
        variant="link"
        tabs={[
          {
            value: "verses",
            label: "My verses",
            href: "/verses",
          },
          {
            value: "search",
            label: "Search",
            href: "/search",
          },
        ]}
        value="verses"
        label="Memorize sections"
      />,
    );
    assert.equal(assertNoDanglingAriaControls(html).length, 0);
  });
});
void describe("tabsIcon", () => {
  const tabs = codeOf("src/widgets/actions/Tabs.tsx");
  void test("the button-variant item carries an icon name; the link item does not", () => {
    const buttonItem = typeBlock(tabs, "TabItem");
    assert.match(buttonItem, /icon\?: IconName;/);
    const linkItem = typeBlock(tabs, "LinkTabItem");
    assert.doesNotMatch(linkItem, /\bicon\b/, "the href form omits the icon slot, like Button's");
    assert.match(linkItem, /href: string;/);
  });
  void test("Tabs resolves names through the registry and labels the list", () => {
    assert.match(tabs, /iconsByName\[tab\.icon\]/);
    assert.match(tabs, /label\?: string;/);
    assert.match(tabs, /platformAccessibilityProps\(\{ accessibilityLabel: label \}\)/);
    // The link list is a plain container, so its label needs the
    // web navigation landmark to be exposed at all (the button
    // list's tablist role carries its label natively).
    assert.match(tabs, /\{\.\.\.navigationRoleProps\}/);
    const accessibility = codeOf("src/widgets/accessibility.ts");
    assert.match(
      accessibility,
      /export const navigationRoleProps = isWeb \? \(\{ role: "navigation" \} as const\) : \(\{\} as const\);/,
    );
  });

  // Runtime imports are lazy, like the buttonIcon block in Button.test.ts, so the
  // source scans still report when the build output is missing.
  let runtimePromise: Promise<Runtime> | undefined;
  function loadRuntime(): Promise<Runtime> {
    runtimePromise ??= (async () => {
      const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
      return {
        React,
        renderToString,
        TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
        baseTheme: dist.baseTheme,
        Tabs: dist.Tabs as TestComponent,
      };
    })();
    return runtimePromise;
  }
  async function renderToHtml(element: ReactNode): Promise<string> {
    return renderSsr(element, { stripStyle: true });
  }
  void test("SSR: the button variant names its tab list and marks the active tab selected", async () => {
    const { Tabs } = await loadRuntime();
    const html = await renderToHtml(
      <Tabs
        tabs={[
          {
            value: "home",
            label: "Home",
            icon: "home",
          },
          {
            value: "search",
            label: "Search",
          },
        ]}
        value="home"
        onValueChange={() => {
          /* noop */
        }}
        label="App sections"
      />,
    );
    assert.match(html, /aria-label="App sections"/, "the tab list carries its accessible name");
    assert.match(html, /role="tablist"/);
    assert.match(html, /aria-selected="true"[^>]*>.*?Home/s, "the active tab is selected");
    assert.match(html, /Search/, "the inactive tab renders its label");
  });
  void test("SSR: link tabs render as anchors carrying their hrefs", async () => {
    const { Tabs } = await loadRuntime();
    const html = await renderToHtml(
      <Tabs
        variant="link"
        tabs={[
          {
            value: "verses",
            label: "My verses",
            href: "/verses",
          },
          {
            value: "search",
            label: "Search",
            href: "/search",
          },
        ]}
        value="verses"
        label="Memorize sections"
      />,
    );
    assert.match(html, /aria-label="Memorize sections"/);
    assert.match(html, /role="navigation"/, "the link list is a navigation landmark on web");
    assert.match(html, /href="\/verses"/, "the current tab is a real link with its href");
    assert.match(html, /href="\/search"/);
    assert.match(html, /aria-current="page"/, "the current page's tab is marked current");
  });
});
