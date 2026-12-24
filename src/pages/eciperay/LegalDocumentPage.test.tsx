/**
 * Contract test for LegalDocumentPage (spudly/design-system#170).
 *
 * LegalDocumentPage is the design-system legal document view: one
 * parameterized page serves both the privacy policy and the terms
 * of service, driven by structured content props. The contract
 * Stephen resolved on the issue (2026-10-28):
 * 1. Content model: structured blocks, not markdown or JSX — the
 *    document crosses as section/block/span type aliases: sections
 *    with titles, paragraph and bullet-list blocks, and text /
 *    strong / code / link spans.
 * 2. Inline links: a link span carries its href in the data and
 *    renders as a real link (a web anchor with that href), per the
 *    navigation rule. There is no press callback and no link-id
 *    indirection — the href in the data is where the link goes.
 * 3. Frame: the page renders the full DS public frame, unified
 *    across the public surfaces — a header with the brand wordmark
 *    and a sign-in link, the document, and a footer carrying the
 *    host's legal links. The frame's links navigate, so they cross
 *    as hrefs with their labels, like the content links.
 * 4. The page title is the level-1 heading (#261/#263 semantics)
 *    and section titles are level 2; the last-updated line renders
 *    the host's pre-formatted date as "Last updated: …".
 *
 * Source scans pin the contract's shape; the SSR tests render the
 * built page and pin what a reader (and a screen reader) actually
 * gets: every block type rendered, link spans as anchors with
 * their hrefs, and the footer present.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { legalDocumentChrome } from "../../../test/pageFixtures.js";
import { readCode, readRepoFile  } from "../../../test/sourceRead.js";
import { loadLegalDocumentRuntime, renderLegalDocumentToHtml } from "../../../test/legalDocumentSsr.js";
import { renderedHeadings, renderWithVoice, sentinelVoice } from "../../../test/ssrRuntime.js";
import * as standalonePagesVoice from "../../../test/standalonePagesVoiceShared.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import * as proseDocument from "../../../test/proseDocumentShared.js";

const code = readCode("src/pages/eciperay/LegalDocumentPage.tsx");
// The document's prose model and renderer live in the page
// itself: an earlier #119 tranche cut extracted them as a
// ProseDocument library component, but Stephen's
// no-new-components rule for tranche PRs (2026-10-29) folded
// them back — the page was the only consumer, and its public
// Legal* type names now define the model directly. The header
// row likewise renders directly in the page since #473 retired
// the DocumentHeader / DocumentFooter components. #119
// tranche 2 moved the renderer's layout primitives into
// widgets (BannerRow, ProseColumn, Col, BulletList):
// the model, rendering, and frame pins below scan the page
// (`prose` is the page source), and the geometry pins scan
// the widget sources the primitives now live in.
const prose = code;
const proseColumn = readCode("src/widgets/layout/ProseColumn.tsx");
const bulletList = readCode("src/widgets/data/BulletList.tsx");
void test("content crosses as structured section/block/span data (#170)", () => {
  for (const spanType of ['"text"', '"strong"', '"code"', '"link"']) {
    assert.ok(
      prose.includes(`type: ${spanType}`),
      `the span model must include the ${spanType} span`,
    );
  }
  assert.match(prose, /type: "link"; label: string; href: string/, "link spans carry label + href");
  assert.match(prose, /type: "paragraph"; spans: LegalDocumentSpan\[\]/, "paragraph block shape");
  assert.match(prose, /type: "list"; items: LegalDocumentSpan\[\]\[\]/, "list block shape");
  assert.match(
    prose,
    /LegalDocumentSection = \{\s*title: string;\s*blocks: LegalDocumentBlock\[\];/,
    "section shape",
  );
  // The page's public names are the #170 contract: the page
  // defines the model under them directly (no separate renderer
  // component exists to alias).
  assert.match(code, /export type LegalDocumentSpan =/, "the page defines the span model");
  assert.match(code, /export type LegalDocumentBlock =/, "the page defines the block model");
  assert.match(code, /export type LegalDocumentSection =/, "the page defines the section model");
  // No app JSX crosses the boundary: the props carry no ReactNode.
  const propsAt = code.indexOf("LegalDocumentPageProps = {");
  const propsBlock = code.slice(propsAt, code.indexOf("};", propsAt));
  assert.ok(!propsBlock.includes("ReactNode"), "page props must not carry ReactNode");
});
void test("link spans render as real anchors with the data's href — no press callback (#170)", () => {
  assert.ok(!code.includes("onLinkPress"), "content links must not report through a callback");
  assert.ok(!code.includes("onPress"), "the page has no press intents at all — links carry hrefs");
  assert.ok(
    !prose.includes("onPress"),
    "the renderer has no press intents either — links carry hrefs",
  );
  assert.match(
    prose,
    /<TextLink\s+key=\{key\}\s+href=\{span\.href\}>/,
    "link span renders a TextLink in its href form (a real anchor with the href)",
  );
});
void test("the full public frame renders: brand, sign-in, and footer links as hrefs (#170)", () => {
  // #473: the header row renders directly in the page — the
  // brand wordmark is BrandLink and sign-in is a TextLink, both
  // real links carrying the page's href props, in a banner row.
  assert.match(
    code,
    /<BrandLink label=\{brandLabel\} href=\{brandHref\} \/>/,
    "brand wordmark is a link with the brand href",
  );
  assert.match(code, /<TextLink href=\{signInHref\}/, "sign-in is a link with the sign-in href");
  assert.match(code, /\{signInLabel\}/, "the page renders its sign-in label in the header row");
  assert.match(code, /\{\.\.\.bannerRoleProps\}/, "the header row is the page's banner landmark");
  // #410: the page footer is BigFooter, rendered by the page's
  // BigFooterShell from the ONE footer prop object; the host's
  // legal links cross as that object's column data.
  assert.match(
    code,
    /<BigFooterShell footer=\{footer\}>/,
    "the page renders BigFooter through its shell from the footer prop",
  );
  assert.match(code, /footer\?: BigFooterData/, "the footer crosses as one BigFooterData object");
  assert.ok(!code.includes("DocumentFooter"), "the page keeps no distinct footer (#410)");
  assert.ok(!code.includes("DocumentHeader"), "the retired DocumentHeader is not composed (#473)");
});
void test("the document renders in a prose column; list blocks carry list semantics (#170)", () => {
  // Prose column: title + sections sit in the centered 768px
  // column (the public surfaces' max-w-3xl), not stretched across
  // a wide viewport; ScreenContainer itself has no cap.
  assert.match(
    proseColumn,
    /const PROSE_MAX_WIDTH = 768;/,
    "prose column width is the public 768px",
  );
  assert.match(
    proseColumn,
    /<Col width="100%" maxWidth=\{PROSE_MAX_WIDTH\} alignSelf="center" gap="l" \{\.\.\.rest\} \/>/,
    'the ProseColumn widget owns the centered 768px column geometry (#119 tranche 2; #746: rendered as Col props, the 16px rhythm is gap "l")',
  );
  assert.match(
    prose,
    /<ProseColumn \{\.\.\.mainRoleProps\}>/,
    "title and sections render inside the centered prose column, which is the main landmark (#366)",
  );
  // List semantics: the BulletList's stack carries the web list role and
  // each item row the listitem role (platform-split props from
  // widgets/accessibility — native has no listitem role).
  assert.match(
    bulletList,
    /<Col gap="s" \{\.\.\.listRoleProps\}>/,
    "list block carries the list role",
  );
  assert.match(
    bulletList,
    /<Row key=\{index\} gap="s" \{\.\.\.listItemRoleProps\}>/,
    "list items carry the listitem role",
  );
  assert.match(prose, /<BulletList key=\{key\} items=/, "list blocks render through BulletList");
});
void test("LegalDocumentPage is exported from its per-component page subpath with its view-model types (#170)", () => {
  const subpaths = readCode("package.json");
  assert.ok(subpaths.includes('"./pages/eciperay/LegalDocumentPage"'), "page exported");
  for (const typeName of [
    "LegalDocumentPageProps",
    "LegalDocumentSection",
    "LegalDocumentBlock",
    "LegalDocumentSpan",
    "LegalDocumentLink",
  ]) {
    assert.ok(code.includes(`type ${typeName}`), `${typeName} must be exported`);
  }
});
void test("stories render the real page for both documents (#170)", () => {
  const stories = readCode("src/pages/eciperay/LegalDocumentPage.stories.tsx");
  assert.ok(stories.includes('title: "Pages/Eciperay/LegalDocumentPage"'), "story title");
  assert.match(stories, /export const PrivacyPolicy/, "privacy story");
  assert.match(stories, /export const TermsOfService/, "terms story");
  assert.ok(stories.includes("legalPrivacyFixture"), "privacy story uses the privacy fixture");
  assert.ok(stories.includes("legalTermsFixture"), "terms story uses the terms fixture");
});

// The lazy runtime loader and SSR render helper are shared with
// the other LegalDocumentPage contract test — see
// test/legalDocumentSsr.tsx (#587 phase 2). Runtime imports stay
// lazy inside that loader so the source-scan tests above still run
// and report when the build output is missing or broken, instead of
// the whole file failing at import time.
const loadRuntime = loadLegalDocumentRuntime;
const renderToHtml = renderLegalDocumentToHtml;

// [{ level, text }] for every rendered heading, in document order.
function anchorHrefs(html: string) {
  return [...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map((match) => match[1]);
}
const fixtureProps = {
  ...legalDocumentChrome,
  sections: [
    {
      title: "Information we collect",
      blocks: [
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "Eciperay collects the information you give us when you ",
            },
            {
              type: "strong",
              text: "create an account",
            },
            {
              type: "text",
              text: " and save recipes, including:",
            },
          ],
        },
        {
          type: "list",
          items: [
            [
              {
                type: "strong",
                text: "Account details.",
              },
              {
                type: "text",
                text: " Your name and email address.",
              },
            ],
            [
              {
                type: "strong",
                text: "Your content.",
              },
              {
                type: "text",
                text: " Recipes, meal plans, and notes you save.",
              },
            ],
          ],
        },
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "Private pages carry a ",
            },
            {
              type: "code",
              text: "noindex",
            },
            {
              type: "text",
              text: " directive so search engines do not list them.",
            },
          ],
        },
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "Questions? Email us at ",
            },
            {
              type: "link",
              label: "legal@example.com",
              href: "mailto:legal@example.com",
            },
            {
              type: "text",
              text: " and we will reply.",
            },
          ],
        },
      ],
    },
  ],
};
void test("SSR: the document renders every block type under a single level-1 title (#170)", async () => {
  const { LegalDocumentPage } = await loadRuntime();
  const html = await renderToHtml(<LegalDocumentPage {...fixtureProps} />);
  const headings = renderedHeadings(html);
  assert.deepEqual(
    headings.filter((h) => h.level === 1).map((h) => h.text),
    ["Privacy Policy"],
    "the document title is the only level-1 heading",
  );
  assert.deepEqual(
    headings.filter((h) => h.level === 2).map((h) => h.text),
    ["Information we collect"],
    "section titles render as level-2 headings",
  );
  assert.ok(html.includes("Last updated: July 22, 2026"), "last-updated line renders");
  // Paragraph block: plain + strong spans in one flow.
  assert.ok(
    html.includes("Eciperay collects the information you give us when you"),
    "paragraph text",
  );
  assert.ok(html.includes("create an account"), "strong span renders");
  // Code span.
  assert.ok(html.includes("noindex"), "code span renders");
  // List block: every item renders, bulleted.
  assert.ok(html.includes("Account details."), "list item strong lead-in renders");
  assert.ok(html.includes("Recipes, meal plans, and notes you save."), "list item text renders");
  assert.ok((html.match(/•/g) ?? []).length >= 2, "list items render with bullet markers");
  // List semantics reach the rendered web tree: the block is a
  // list and each bulleted row a list item.
  assert.ok(html.includes('role="list"'), "list block renders with the list role");
  assert.ok(
    (html.match(/role="listitem"/g) ?? []).length >= 2,
    "list items render with the listitem role",
  );
});
void test("SSR: content and frame links render as anchors with their hrefs (#170)", async () => {
  const { LegalDocumentPage } = await loadRuntime();
  const html = await renderToHtml(<LegalDocumentPage {...fixtureProps} />);
  const hrefs = anchorHrefs(html);
  assert.ok(hrefs.includes("mailto:legal@example.com"), "content mailto link is an anchor");
  assert.ok(html.includes("legal@example.com"), "content link label renders");
  assert.ok(hrefs.includes("/"), "brand wordmark links home");
  assert.ok(html.includes("Eciperay"), "brand label renders");
  assert.ok(hrefs.includes("/login"), "sign-in link is an anchor");
  // Footer present: both legal links render as anchors after the document.
  assert.ok(hrefs.includes("/privacy"), "footer privacy link is an anchor");
  assert.ok(hrefs.includes("/terms"), "footer terms link is an anchor");
  assert.ok(
    html.indexOf('href="/privacy"') > html.indexOf("Information we collect"),
    "the footer renders after the document sections",
  );
});

void test("LegalDocumentPage renders its last-updated line from the voice object", async () => {
  const { loadRuntime } = standalonePagesVoice;
  const { h, LegalDocumentPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "legalDocumentPage", {
    lastUpdatedLabel: (date: string) => `SENT updated ${date}`,
  });
  const html = await renderWithVoice(
    h(LegalDocumentPage, {
      title: "Terms",
      lastUpdated: "Jan 1, 2027",
      sections: [],
      brandLabel: "Brand",
      brandHref: "/",
      signInLabel: "Sign in",
      signInHref: "/sign-in",
    }),
    voice,
  );
  assert.ok(
    html.includes("SENT updated Jan 1, 2027"),
    "the last-updated line renders through the voice formatter",
  );
});

void test("ProseDocument is not a library component — the page carries the model types", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    dist.ProseDocument,
    undefined,
    "ProseDocument must not be exported — it is composed inside LegalDocumentPage",
  );
  const widgetExports = readRepoFile("package.json");
  assert.ok(!widgetExports.includes("ProseDocument"), "the widget subpaths must not name it");
  const types = readRepoFile("dist/pages/eciperay/LegalDocumentPage.d.ts");
  for (const name of ["LegalDocumentSection", "LegalDocumentBlock", "LegalDocumentSpan"]) {
    assert.match(types, new RegExp(name), `${name} must be a type export of the page`);
  }
});

void test("the content model is structured data — spans, blocks, sections (built type surface)", () => {
  const types = readRepoFile("dist/pages/eciperay/LegalDocumentPage.d.ts");
  // The built declaration emits each shape multi-line, one
  // field per line (verified against the actual .d.ts).
  assert.match(types, /\{\n\s+type: "text";\n\s+text: string;\n\}/);
  assert.match(types, /\{\n\s+type: "strong";\n\s+text: string;\n\}/);
  assert.match(types, /\{\n\s+type: "code";\n\s+text: string;\n\}/);
  assert.match(types, /\{\n\s+type: "link";\n\s+label: string;\n\s+href: string;\n\}/);
  assert.match(types, /\{\n\s+type: "paragraph";\n\s+spans: LegalDocumentSpan\[\];\n\}/);
  assert.match(types, /\{\n\s+type: "list";\n\s+items: LegalDocumentSpan\[\]\[\];\n\}/);
  assert.match(types, /title: string;\s+blocks: LegalDocumentBlock\[\];/);
  assert.ok(!/\binterface\b/.test(types), "the model types are aliases, never interfaces");
});

void test("SSR: the page renders the document's title, sections, spans, and list semantics", async () => {
  const { loadRuntime, renderToHtml, fixture } = proseDocument;
  const { LegalDocumentPage } = await loadRuntime();
  const html = await renderToHtml(<LegalDocumentPage {...fixture} />);
  assert.ok(html.includes("Terms of Service"), "title renders");
  assert.ok(html.includes("Last updated: July 22, 2026"), "last-updated line renders");
  assert.ok(html.includes("Using the service"), "section title renders");
  assert.ok(html.includes("fair use"), "strong span renders");
  assert.ok(html.includes("noindex"), "code span renders");
  assert.ok((html.match(/•/g) ?? []).length >= 2, "list items render bulleted");
  assert.ok(html.includes('role="list"'), "list block carries the list role");
  assert.ok((html.match(/role="listitem"/g) ?? []).length >= 2, "items carry the listitem role");
  assert.ok(
    /<a [^>]*href="mailto:legal@example\.com"/.test(html),
    "link spans render as anchors with their hrefs",
  );
});
