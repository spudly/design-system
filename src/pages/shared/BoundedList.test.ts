/**
 * Contract test for BoundedList (spudly/design-system#119), the
 * shared bounded FlatList the fixed-shell list pages render.
 *
 * BoundedList is the list half of the #119 page-fix program: it
 * owns the two pieces of list styling the pages used to apply
 * themselves, so the pages can drop them entirely —
 * 1. The #188 bounding: `flex: 1` on the FlatList, exactly. A
 *    list that sizes to its content inside a non-scrolling shell
 *    overflows the viewport and never scrolls; the bounding must
 *    land on the FlatList itself.
 * 2. Row separation: a separator of the spacing scale's step 2
 *    (8px) between rows, rendered by the list — the separation
 *    the row cards' bottom margin used to provide.
 *
 * It lives in src/pages as internal scaffolding (the PageFrame
 * pattern): it imports react-native and it is not a page, so
 * under the pages-only export contract (#298) it is NOT exported
 * from the pages barrel — the pages that use it import it
 * directly.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 6b: BoundedList is called directly (with react-native
 * stubbed, per the tranche 6a pattern) and the FlatList element
 * it returns is inspected — its style, separator, and the props
 * it forwards — and the three fixed-shell list pages are called
 * and checked for the BoundedList element in their trees. The
 * built pages barrel (dist/pages/index.d.ts — a built-artifact
 * read, not a source read) pins BoundedList's absence from the
 * export surface. The former source-readable pin, the retired
 * BoundedListLoading helper-name pin, and the RecipesPage
 * loading-slot scan were deleted: the first two pin
 * implementation detail with no behavioral contract, and
 * RecipesPage's loading rows are RecipesPage's own contract,
 * pinned by its own tests. The separator components are
 * internal functions, so their rendered heights are read by
 * calling the separator the list element carries.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const header = () => null;
const onEndReached = () => { /* noop */ };

const here = dirname(fileURLToPath(import.meta.url));

// BoundedList imports react-native, whose Flow-typed source
// plain Node cannot parse; redirect the bare specifier to an
// inert stub before the module is imported. The tests inspect
// the FlatList element's props and call its separator — they
// never render the FlatList itself.
const reactNativeStubUrl =
  "data:text/javascript,export%20function%20FlatList()%7Breturn%20null%3B%7D%0Aexport%20function%20View()%7Breturn%20null%3B%7D%0A";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- node:module register() loads external/data-URL loader hooks before test imports; registerHooks() cannot register hook modules by URL
register(
  `data:text/javascript,${ 
    encodeURIComponent(
      `export async function resolve(specifier, context, nextResolve) {\n` +
        `  if (specifier === "react-native") return { shortCircuit: true, url: ${JSON.stringify(reactNativeStubUrl)} };\n` +
        `  return nextResolve(specifier, context);\n` +
        `}`,
    )}`,
);

type ListElement = {
  type: unknown;
  props: {
    style?: unknown;
    data?: unknown;
    keyExtractor?: unknown;
    renderItem?: unknown;
    ItemSeparatorComponent: (props: Record<string, unknown>) => ListElement;
    ListHeaderComponent?: unknown;
    onEndReached?: unknown;
    onEndReachedThreshold?: unknown;
    keyboardShouldPersistTaps?: unknown;
    contentContainerStyle?: unknown;
    children?: unknown;
  } & Record<string, unknown>;
};

type Runtime = {
  BoundedList: (props: Record<string, unknown>) => ListElement;
  FlatList: unknown;
  View: unknown;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const list: Record<string, unknown> = await import("../../../dist/pages/shared/BoundedList.js") as Record<string, unknown>;
    const rn: Record<string, unknown> = await import("react-native");
    return {
      BoundedList: list.BoundedList as Runtime["BoundedList"],
      FlatList: rn.FlatList,
      View: rn.View,
    };
  })();
  return runtimePromise;
}

const DATA = [{ id: "a" }, { id: "b" }];
const keyExtractor = (item: { id: string }) => item.id;
const renderItem = () => null;

void test("the FlatList is height-bounded with flex: 1, exactly (#188)", async () => {
  const { BoundedList, FlatList } = await loadRuntime();
  const tree = BoundedList({ data: DATA, keyExtractor, renderItem });
  assert.equal(tree.type, FlatList, "BoundedList renders the FlatList itself");
  assert.deepEqual(tree.props.style, { flex: 1 }, "the bounding lands on the FlatList itself");
});

void test("row separation is the spacing scale's step 2, rendered by the list itself", async () => {
  const { BoundedList, View } = await loadRuntime();
  const tree = BoundedList({ data: DATA, keyExtractor, renderItem });
  const Separator = tree.props.ItemSeparatorComponent;
  assert.equal(typeof Separator, "function", "the list renders the separator itself by default");
  const separatorEl = Separator({});
  assert.equal(separatorEl.type, View);
  assert.deepEqual(
    separatorEl.props.style,
    { height: 8 },
    "the default separator is the spacing scale's step 2 (8px)",
  );
  const md = BoundedList({ data: DATA, keyExtractor, renderItem, separator: "md" });
  assert.deepEqual(
    md.props.ItemSeparatorComponent({}).props.style,
    { height: 12 },
    "md is the 12px card rhythm (spacing step 3)",
  );
  const none = BoundedList({ data: DATA, keyExtractor, renderItem, separator: "none" });
  assert.equal(none.props.ItemSeparatorComponent, undefined, "separator none renders no separator");
});

void test("the API mirrors the FlatList props the pages use — data, keyExtractor, renderItem", async () => {
  const { BoundedList } = await loadRuntime();
  const tree = BoundedList({ data: DATA, keyExtractor, renderItem });
  assert.equal(tree.props.data, DATA);
  assert.equal(tree.props.keyExtractor, keyExtractor);
  assert.equal(tree.props.renderItem, renderItem);
});

void test("the catalog slots and handlers are passed through only when given", async () => {
  const { BoundedList } = await loadRuntime();
  const bare = BoundedList({ data: DATA, keyExtractor, renderItem });
  for (const prop of [
    "ListHeaderComponent",
    "ListEmptyComponent",
    "ListFooterComponent",
    "onEndReached",
    "onEndReachedThreshold",
    "onScroll",
    "onLayout",
    "onContentSizeChange",
    "keyboardShouldPersistTaps",
    "contentContainerStyle",
  ]) {
    assert.ok(!(prop in bare.props), `${prop} must not reach the FlatList when not given`);
  }
  const full = BoundedList({
    data: DATA,
    keyExtractor,
    renderItem,
    ListHeaderComponent: header,
    onEndReached,
    onEndReachedThreshold: 0.5,
    keyboardShouldPersistTaps: "handled",
    contentInset: "page",
  });
  assert.equal(full.props.ListHeaderComponent, header);
  assert.equal(full.props.onEndReached, onEndReached);
  assert.equal(full.props.onEndReachedThreshold, 0.5);
  assert.equal(full.props.keyboardShouldPersistTaps, "handled");
  assert.deepEqual(
    full.props.contentContainerStyle,
    { paddingHorizontal: 16, paddingBottom: 32 },
    "the page content inset is the standard page geometry (spacing steps 4 and 8)",
  );
});

void test("BoundedList is internal: not exported from the built pages barrel", async () => {
  const { BoundedList } = await loadRuntime();
  assert.equal(typeof BoundedList, "function", "the internal module loads");
  const types = readFileSync(join(here, "../../..", "dist", "pages", "index.d.ts"), "utf8");
  assert.ok(
    !types.includes("BoundedList"),
    "BoundedList must not be exported from the pages barrel — it is internal page scaffolding (the PageFrame pattern)",
  );
});

// Depth-first search for an element of the given type anywhere
// in an element tree (children may be nested in arrays).
function findByType(node: unknown, type: unknown): ListElement | undefined {
  if (node === null || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node as unknown[]) {
      const found = findByType(child, type);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  const element = node as ListElement;
  if (element.type === type) return element;
  return findByType(element.props.children, type);
}

void test("the three fixed-shell list pages render BoundedList", async () => {
  const { BoundedList } = await loadRuntime();
  const verses = [
    { id: "v1", reference: "Ether 12:27", text: "And if men come unto me" },
    { id: "v2", reference: "Moroni 10:4", text: "And when ye shall receive these things" },
  ];
  const verseSearch = (await import("../../../dist/pages/memorize/VerseSearchPage.js")) as {
    VerseSearchPage: (props: Record<string, unknown>) => unknown;
  };
  const searchTree = verseSearch.VerseSearchPage({
    query: "weakness",
    onQueryChange: () => { /* noop */ },
    onSearch: () => { /* noop */ },
    isSearching: false,
    usingDemo: false,
    errorMessage: null,
    results: verses,
    onAddVerse: () => { /* noop */ },
  });
  assert.ok(findByType(searchTree, BoundedList), "VerseSearchPage must render BoundedList");
  const review = (await import("../../../dist/pages/memorize/MemorizeReviewPage.js")) as {
    MemorizeReviewPage: (props: Record<string, unknown>) => unknown;
  };
  const reviewTree = review.MemorizeReviewPage({
    verses,
    onRememberedPress: () => { /* noop */ },
    onForgotPress: () => { /* noop */ },
  });
  assert.ok(findByType(reviewTree, BoundedList), "MemorizeReviewPage must render BoundedList");
  const mine = (await import("../../../dist/pages/memorize/MyVersesPage.js")) as {
    MyVersesPage: (props: Record<string, unknown>) => unknown;
  };
  const mineTree = mine.MyVersesPage({
    verses: verses.map((v) => ({ ...v, drillHref: `/drill/${v.id}`, status: "learning" })),
    onRemoveVerse: () => { /* noop */ },
  });
  assert.ok(findByType(mineTree, BoundedList), "MyVersesPage must render BoundedList");
});
