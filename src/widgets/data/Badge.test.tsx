import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";

void describe("badgeBorder", () => {
  const srcPath = join(
    dirname(fileURLToPath(import.meta.url)),
    "../../..",
    "src",
    "widgets",
    "data",
    "Badge.tsx",
  );
  const text = readFileSync(srcPath, "utf8");
  void test("the badge pill has a 1px border (#174)", () => {
    assert.ok(
      text.includes('borderWidth={1}'),
      "Badge's Row must set borderWidth 1 so the Badge renders a 1px border (#174)",
    );
  });
  void test("the badge border uses the tone's text color (#174)", () => {
    assert.ok(
      text.includes('borderColor = isSelected ? "$primary" : (tagLight ?? styles.text)'),
      "Badge must compute borderColor from the tag light shade while unselected (tagLight ?? styles.text — the tone fallback when no tag color resolves) so the border is the same color as the badge text for every tone (#174, inverted tag form #799); the selectable form's selected state takes the primary fill instead (the badgeSelectable block in this file)",
    );
  });
});
void describe("badgeSelectable", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const root = join(here, "../../..");
  const badgeSource = readFileSync(join(root, "src", "widgets", "data", "Badge.tsx"), "utf8");
  void test("Badge declares the selectable form, gated on a press handler", () => {
    assert.ok(badgeSource.includes("selected?: boolean"), "Badge must declare the selected prop");
    assert.ok(
      badgeSource.includes("const selectable = onPress !== undefined"),
      "the selectable form must be gated on a press handler being passed",
    );
    assert.ok(
      badgeSource.includes("selectable && selected === true"),
      "selected must only take effect on the selectable form",
    );
  });
  void test("a selectable Badge announces a toggle: aria-pressed on web, selected state on native", () => {
    assert.ok(
      badgeSource.includes('"aria-pressed": selected ?? false'),
      "web must announce the toggle with aria-pressed",
    );
    assert.ok(
      badgeSource.includes("accessibilityState: { selected: selected ?? false, disabled }"),
      "native must announce the toggle with the selected accessibility state",
    );
    assert.ok(
      badgeSource.includes('platformAccessibilityProps({ accessibilityRole: "button" })'),
      "the selectable form must take the button role through the platform helper",
    );
  });
  void test("a selectable Badge is keyboard-operable on web: focusable, Enter/Space, no held-key repeats", () => {
    assert.ok(
      badgeSource.includes("tabIndex: disabled ? -1 : 0"),
      "an enabled selectable badge must be focusable on web; a disabled one leaves the tab order",
    );
    assert.ok(
      badgeSource.includes("onKeyDown: handleKeyDown"),
      "a selectable badge must wire the activation-keys handler",
    );
    assert.ok(
      badgeSource.includes('event.key === "Enter" || event.key === " "'),
      "Enter and Space must invoke the press callback",
    );
    assert.ok(
      badgeSource.includes("if (!event.repeat)"),
      "a held key must not re-activate (it would flip the selection back and forth)",
    );
  });
  void test("the selected treatment is the primary fill with the on-primary label ink", () => {
    assert.ok(
      badgeSource.includes('isSelected ? "$primary"'),
      "a selected badge must take the primary fill",
    );
    assert.ok(
      badgeSource.includes('isSelected ? "$onPrimary"'),
      "a selected badge's label must take the on-primary ink",
    );
  });

  // Runtime imports are lazy (inside the SSR tests) so the
  // source-scan tests above still run and report when the build
  // output is missing or broken.
  type TestComponent = (props: Record<string, unknown>) => ReactNode;
  type TestRuntime = {
    React: { createElement: unknown }; renderToString: (element: ReactNode) => string; TamaguiProvider: TestComponent;
    createTamaguiConfig: (theme: unknown) => Record<string, unknown>; baseTheme: unknown; Badge: TestComponent;
  };

  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const reactModule = await import("react");
      const React = reactModule.default as unknown as TestRuntime["React"];
      const serverModule = (await import("react-dom/server")) as Record<string, unknown>; const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
      const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
      const dist: Record<string, unknown> = await loadInternalDist();
      return {
        React, renderToString, TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"], baseTheme: dist.baseTheme, Badge: dist.Badge as TestComponent,
      };
    })();
    return runtimePromise;
  }
  async function renderToHtml(element: ReactNode) {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(<TamaguiProvider config={config} defaultTheme="light">{element}</TamaguiProvider>);
    const styleEnd = html.lastIndexOf("</style>");
    return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
  }
  void test("SSR: a selectable Badge renders the button role with aria-pressed tracking selected", async () => {
    const { Badge } = await loadRuntime();
    const selectedHtml = await renderToHtml(
      <Badge selected={true} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(selectedHtml, /role="button"/, "a selectable badge takes the button role");
    assert.match(selectedHtml, /aria-pressed="true"/, "a selected badge announces pressed");
    assert.match(selectedHtml, /tabindex="0"/, "a selectable badge is keyboard-focusable");
    const unselectedHtml = await renderToHtml(
      <Badge selected={false} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(
      unselectedHtml,
      /aria-pressed="false"/,
      "an unselected badge announces not pressed",
    );
  });
  void test("a disabled selectable Badge never activates and announces its state", async () => {
    assert.ok(
      badgeSource.includes('if (!disabled && (event.key === "Enter"'),
      "the keyboard handler must not activate a disabled badge",
    );
    assert.ok(
      badgeSource.includes("onPress: disabled ? undefined : onPress"),
      "a disabled badge carries no press handler",
    );
    assert.ok(
      badgeSource.includes('"aria-disabled": disabled'),
      "web must announce a disabled selectable badge",
    );
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(
      <Badge selected={true} disabled={true} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(html, /aria-pressed="true"/, "a disabled badge still announces its toggle state");
    assert.match(html, /aria-disabled="true"/, "a disabled badge announces disabled");
    assert.match(html, /tabindex="-1"/, "a disabled badge is out of the tab order");
  });
  void test("SSR: a display-only Badge renders no button role and no pressed state", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge tone="info">Syncing</Badge>);
    assert.ok(!html.includes("aria-pressed"), "a display-only badge carries no pressed state");
    assert.ok(!html.includes('role="button"'), "a display-only badge carries no button role");
  });
});
void describe("badgeRemovable", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const root = join(here, "../../..");
  const badgeSource = readFileSync(join(root, "src", "widgets", "data", "Badge.tsx"), "utf8");
  void test("Badge declares the removable form, gated on a remove handler", () => {
    assert.ok(badgeSource.includes("onRemove?: () => void"), "Badge must declare the onRemove prop");
    assert.ok(
      badgeSource.includes("removeAccessibilityLabel?: string"),
      "Badge must declare the remove button's accessible-name override",
    );
    assert.ok(
      badgeSource.includes("const removable = onRemove !== undefined"),
      "the removable form must be gated on a remove handler being passed",
    );
  });
  void test("the × is its own button with an accessible name; the label stays text", () => {
    assert.ok(
      badgeSource.includes("accessibilityLabel: removeLabel"),
      "the × button must carry the remove accessible name through the platform helper",
    );
    assert.ok(
      badgeSource.includes(`\`Remove \${children}\``),
      "the default remove name is Remove <label> for a string label",
    );
    assert.ok(badgeSource.includes("×"), "the remove control renders the × glyph");
  });
  void test("the removable × is keyboard-operable on web and inert while disabled", () => {
    assert.ok(
      badgeSource.includes("onKeyDown: handleRemoveKeyDown"),
      "the × must wire the activation-keys handler",
    );
    assert.ok(
      badgeSource.includes("onPress: disabled ? undefined : onRemove"),
      "a disabled chip's × carries no press handler",
    );
    assert.ok(
      badgeSource.includes("removable && disabled ? 0.5 : undefined"),
      "a disabled removable badge dims",
    );
  });
  type TestComponent = (props: Record<string, unknown>) => ReactNode;
  type TestRuntime = {
    React: { createElement: unknown }; renderToString: (element: ReactNode) => string; TamaguiProvider: TestComponent;
    createTamaguiConfig: (theme: unknown) => Record<string, unknown>; baseTheme: unknown; Badge: TestComponent;
  };

  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const reactModule = await import("react");
      const React = reactModule.default as unknown as TestRuntime["React"];
      const serverModule = (await import("react-dom/server")) as Record<string, unknown>; const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
      const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
      const dist: Record<string, unknown> = await loadInternalDist();
      return {
        React, renderToString, TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"], baseTheme: dist.baseTheme, Badge: dist.Badge as TestComponent,
      };
    })();
    return runtimePromise;
  }
  async function renderToHtml(element: ReactNode) {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(<TamaguiProvider config={config} defaultTheme="light">{element}</TamaguiProvider>);
    const styleEnd = html.lastIndexOf("</style>");
    return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
  }
  void test("SSR: a removable Badge renders the label as text and the × as a named button", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge onRemove={() => null}>Weeknight</Badge>);
    assert.ok(html.includes("Weeknight"), "the chip label renders");
    assert.ok(html.includes("×"), "the × control renders");
    assert.match(html, /role="button"/, "the × takes the button role");
    assert.ok(
      html.includes('aria-label="Remove Weeknight"'),
      "the × button's accessible name defaults to Remove <label>",
    );
    assert.ok(!html.includes("aria-pressed"), "the removable form announces no pressed state");
    const named = await renderToHtml(
      <Badge onRemove={() => null} removeAccessibilityLabel="Remove Weeknight tag">
        Weeknight
      </Badge>,
    );
    assert.ok(
      named.includes('aria-label="Remove Weeknight tag"'),
      "an explicit removeAccessibilityLabel wins over the default",
    );
  });
  void test("SSR: a disabled removable Badge announces disabled and leaves the tab order", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(
      <Badge disabled onRemove={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(html, /aria-disabled="true"/, "a disabled chip's × announces disabled");
    assert.match(html, /tabindex="-1"/, "a disabled chip's × is out of the tab order");
  });
  void test("SSR: a display-only Badge renders no × control", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge tone="info">Syncing</Badge>);
    assert.ok(!html.includes("×"), "a display-only badge carries no remove control");
  });
});
void describe("badgeTagForm", async () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  const dist: Record<string, unknown> = await loadInternalDist();
  void test("Badge is exported and TagPill is gone (#183)", () => {
    assert.equal(typeof dist.Badge, "function", "Badge must be exported");
    assert.equal(dist.TagPill, undefined, "TagPill must not be exported");
  });
  void test("Badge's color form keeps TagPill's type contract, inverted (#799)", () => {
    const source = readFileSync(join(root, "src", "widgets", "data", "Badge.tsx"), "utf8");
    assert.ok(
      source.includes("color?: TagColorName"),
      "Badge color must be the strict TagColorName token union, not a raw string",
    );
    assert.ok(
      source.includes("useTagColorShadeResolver"),
      "Badge must resolve tag shades through the shared token shade resolver",
    );
    assert.ok(
      source.includes('resolveTagColorShade(color, "dark")'),
      "surface must be the tag color's dark shade token (#799)",
    );
    assert.ok(
      source.includes('resolveTagColorShade(color, "light")'),
      "label and border must be the tag color's light shade token (#799)",
    );
    assert.ok(
      source.includes("fontSize: tokens.typography.fontSize.xs"),
      "tag label must use the extra-small type step, same as the status form",
    );
    assert.ok(
      source.includes("fontWeight: tokens.typography.fontWeight.semibold"),
      "tag label must use the semibold weight, same as the status form",
    );
    assert.ok(source.includes("borderWidth={1}"), "Badge must carry the 1px border (#174)");
    assert.ok(
      source.includes('const borderColor = isSelected ? "$primary" : (tagLight ?? styles.text)'),
      "the border must be the tag light shade in the color form and match the text color in the tone form while unselected (#799, #174)",
    );
    assert.ok(
      source.includes('const textColor = isSelected ? "$onPrimary" : (tagLight ?? styles.text)'),
      "the label must be the tag light shade in the color form and the tone text color in the tone form while unselected",
    );
  });
  void test("no source file still imports TagPill (#183)", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, {
        withFileTypes: true,
      })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (
          /\.(ts|tsx)$/.test(entry.name) &&
          !entry.name.endsWith(".test.ts") &&
          !entry.name.endsWith(".test.tsx") &&
          readFileSync(path, "utf8").includes("TagPill.js")
        )
          offenders.push(path);
      }
    };
    walk(join(root, "src"));
    assert.deepEqual(offenders, [], `TagPill still imported in: ${offenders.join(", ")}`);
  });
});
