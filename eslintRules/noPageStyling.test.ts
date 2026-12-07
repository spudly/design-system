/**
 * Tests for the design-system/no-page-styling ESLint rule (#119,
 * simplified shape per #297): page components must not apply
 * styling directly — no direct Tamagui imports, no className, no
 * inline style prop.
 *
 * Two layers:
 *
 * - Rule behaviour, driven through ESLint's Linter with espree (the
 *   default parser) on plain-JSX snippets: espree cannot parse
 *   TypeScript syntax, but the rule operates purely on JSX nodes, so
 *   JSX snippets exercise it fully. The configs below mirror the
 *   src/pages/** + src/views/** block in eslint.config.ts (#698
 *   extended the rule's scope from pages to views).
 * - Dormancy, driven through the repo's REAL eslint.config.ts (loaded
 *   with jiti): typescriptPendingIgnores currently ignores every
 *   .ts/.tsx file (typescript-eslint has no TypeScript 7 parser), so
 *   the rule must produce zero reports today — and the wiring that
 *   activates it at the TS lint restoration must be in place.
 */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { Linter } from "eslint";
import { createJiti } from "jiti";

import plugin from "./noPageStyling.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const linter = new Linter();

const pagesConfig: Linter.Config[] = [
  {
    files: ["src/pages/**/*.tsx"],
    plugins: { "design-system": plugin },
    languageOptions: {
      parserOptions: { ecmaVersion: 2022, ecmaFeatures: { jsx: true } },
    },
    rules: { "design-system/no-page-styling": "error" as const },
  },
];

const viewsConfig: Linter.Config[] = [
  {
    files: ["src/views/**/*.tsx"],
    plugins: { "design-system": plugin },
    languageOptions: {
      parserOptions: { ecmaVersion: 2022, ecmaFeatures: { jsx: true } },
    },
    rules: { "design-system/no-page-styling": "error" as const },
  },
];

function lintPage(code: string, filename = "src/pages/ExamplePage.tsx") {
  return linter.verify(code, pagesConfig, { filename });
}

function lintView(code: string, filename = "src/views/ExampleView.tsx") {
  return linter.verify(code, viewsConfig, { filename });
}

function viewMessageIds(code: string, filename?: string): (string | undefined)[] {
  return lintView(code, filename).map((message) => message.messageId);
}

function messageIds(code: string, filename?: string): (string | undefined)[] {
  return lintPage(code, filename).map((message) => message.messageId);
}

void test("direct Tamagui imports are banned in pages", () => {
  assert.deepEqual(messageIds(`import { YStack } from "tamagui";`), ["tamaguiImport"]);
  assert.deepEqual(messageIds(`import { View } from "@tamagui/core";`), ["tamaguiImport"]);
  assert.deepEqual(messageIds(`import "tamagui";`), ["tamaguiImport"]);
});

void test("non-Tamagui imports are untouched", () => {
  assert.deepEqual(messageIds(`import { Alert } from "../../components";`), []);
  assert.deepEqual(messageIds(`import React from "react";`), []);
});

void test("dynamic Tamagui imports are banned in pages", () => {
  assert.deepEqual(messageIds(`const m = import("tamagui");`), ["tamaguiImport"]);
  assert.deepEqual(messageIds(`const m = import("@tamagui/core");`), ["tamaguiImport"]);
  assert.deepEqual(messageIds(`const m = import("react");`), []);
  assert.deepEqual(messageIds(`const m = import(null);`), []);
  assert.deepEqual(messageIds("const m = import(`tamagui`);"), ["tamaguiImport"]);
  assert.deepEqual(messageIds("const m = import(`react`);"), []);
  assert.deepEqual(messageIds(`const m = import(\`\${name}\`);`), []);
});

void test("className and the inline style prop are banned in pages", () => {
  assert.deepEqual(messageIds(`<div className="x" />`), ["className"]);
  assert.deepEqual(messageIds(`<Text style={{ color: "red" }} />`), ["styleProp"]);
});

void test("Tamagui styling props are no longer enumerated (#297 simplification)", () => {
  assert.deepEqual(messageIds(`<Text color="$primary" />`), []);
  assert.deepEqual(messageIds(`<Text fontSize={16} />`), []);
  assert.deepEqual(messageIds(`<Card hoverStyle={{ opacity: 0.8 }} />`), []);
  assert.deepEqual(messageIds(`<Card $gtSm={{ padding: 8 }} />`), []);
});

void test("layout primitives, spreads and styled() are not policed on their own", () => {
  assert.deepEqual(messageIds(`<YStack gap="$2" />`), []);
  assert.deepEqual(messageIds(`<Button {...chipProps} />`), []);
  assert.deepEqual(messageIds(`const Box = styled(View, {});`), []);
});

void test("semantic props, data and callbacks are untouched", () => {
  assert.deepEqual(messageIds(`<Alert intent="error" />`), []);
  assert.deepEqual(messageIds(`<Button variant="secondary" onPress={handler} disabled />`), []);
  assert.deepEqual(messageIds(`<RecipesPage items={items} onRecipePress={handler} />`), []);
});

void test("the rule only applies where the config scopes it (src/pages/**)", () => {
  const messages = lintPage(`<div className="x" />`, "src/widgets/Example.tsx");
  const ruleReports = messages.filter(
    (message) => message.ruleId === "design-system/no-page-styling",
  );
  assert.deepEqual(ruleReports, []);
});

void test("direct Tamagui imports are banned in views (#698)", () => {
  assert.deepEqual(viewMessageIds(`import { YStack } from "tamagui";`), ["tamaguiImport"]);
  assert.deepEqual(viewMessageIds(`import { View } from "@tamagui/core";`), ["tamaguiImport"]);
  assert.deepEqual(viewMessageIds(`const m = import("tamagui");`), ["tamaguiImport"]);
  assert.deepEqual(viewMessageIds(`import { Alert } from "../../components";`), []);
});

void test("className and the inline style prop are banned in views (#698)", () => {
  assert.deepEqual(viewMessageIds(`<div className="x" />`), ["className"]);
  assert.deepEqual(viewMessageIds(`<Text style={{ color: "red" }} />`), ["styleProp"]);
  assert.deepEqual(viewMessageIds(`<Alert intent="error" />`), []);
});

void test("eslint.config.ts wires the rule at error for pages, including stories (#1036)", async () => {
  const jiti = createJiti(import.meta.url);
  const config = await jiti.import<Linter.Config[]>(join(repoRoot, "eslint.config.ts"));
  const pagesBlock = config.find(
    (block) => block.files?.includes("src/pages/**/*.tsx") && block.rules,
  );
  assert.ok(pagesBlock, "a config block must target src/pages/**/*.tsx");
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- assert.ok above guarantees this config block and its rules exist
  assert.equal(pagesBlock.rules!["design-system/no-page-styling"], "error");
  assert.ok(pagesBlock.plugins?.["design-system"], "the design-system plugin must be registered");
  // #1036 removed the stories exemption: page stories match the
  // src/pages/**/*.tsx glob above, so they inherit "error"; no block
  // may turn the rule off for them.
  const offBlock = config.find(
    (block) =>
      block.files?.includes("src/pages/**/*.stories.tsx") &&
      block.rules?.["design-system/no-page-styling"] === "off",
  );
  assert.equal(offBlock, undefined, "no config block may exempt page stories from the rule");
});

void test("eslint.config.ts wires the rule at error for views, including view stories (#698, #1036)", async () => {
  const jiti = createJiti(import.meta.url);
  const config = await jiti.import<Linter.Config[]>(join(repoRoot, "eslint.config.ts"));
  const viewsBlock = config.find(
    (block) => block.files?.includes("src/views/**/*.tsx") && block.rules?.["design-system/no-page-styling"],
  );
  assert.ok(viewsBlock, "a config block must target src/views/**/*.tsx with the rule");
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- assert.ok above guarantees this config block and its rules exist
  assert.equal(viewsBlock.rules!["design-system/no-page-styling"], "error");
  // #1036 removed the view-stories exemption: view stories match the
  // src/views/**/*.tsx glob above, so they inherit "error"; no block
  // may turn the rule off for them.
  const offBlock = config.find(
    (block) =>
      block.files?.includes("src/views/**/*.stories.tsx") &&
      block.rules?.["design-system/no-page-styling"] === "off",
  );
  assert.equal(offBlock, undefined, "no config block may exempt view stories from the rule");
});

void test("dormant today: the real config reports nothing for a violating view (#698)", async () => {
  const jiti = createJiti(import.meta.url);
  const config = await jiti.import<Linter.Config[]>(join(repoRoot, "eslint.config.ts"));
  const messages = linter.verify(`<div className="x" />`, config, {
    filename: "src/views/ExampleView.tsx",
  });
  const ruleReports = messages.filter(
    (message) => message.ruleId === "design-system/no-page-styling",
  );
  assert.deepEqual(ruleReports, []);
});

void test("dormant today: the real config reports nothing for a violating page", async () => {
  const jiti = createJiti(import.meta.url);
  const config = await jiti.import<Linter.Config[]>(join(repoRoot, "eslint.config.ts"));
  const messages = linter.verify(`<div className="x" />`, config, {
    filename: "src/pages/ExamplePage.tsx",
  });
  const ruleReports = messages.filter(
    (message) => message.ruleId === "design-system/no-page-styling",
  );
  assert.deepEqual(ruleReports, []);
});
