/* eslint-disable test-colocation/exact-base-name -- multi-module contract test: it pins the ProseDocument renderer and the surfaces that compose it together, so no single sibling module is its subject; colocated in src/widgets with the renderer it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for the prose document renderer
 * (spudly/design-system#170, extracted for #119, folded back
 * 2026-10-29): the structured prose renderer was extracted
 * from LegalDocumentPage as a ProseDocument library component
 * in the public-pages tranche, but Stephen's
 * no-new-components rule for tranche PRs (2026-10-29) requires
 * a tranche PR to add nothing under src/widgets/ — the
 * page was the only consumer, so the renderer and its content
 * model (sections of paragraph/list blocks of
 * text/strong/code/link spans) were folded back into
 * LegalDocumentPage, under the page's public Legal* type
 * names. This test guards the end state (no ProseDocument
 * component exists on the built surface) and pins the model
 * and the rendering where they now live: the built page's
 * type surface, and the built page rendered at runtime.
 *
 * Converted from source scans to runtime checks in #981: the
 * content model is pinned on the built page's .d.ts (a
 * built-artifact read — the discriminated span/block shapes
 * are the page's public type contract) instead of the page
 * source, and the barrel absence check runs against the
 * built widgets surface. Deleted: the file-absence checks
 * (absence of a source file is not a runtime contract) and
 * the source-level no-press-callbacks scan (link spans
 * rendering as real anchors with hrefs is asserted on the
 * SSR output below — the link-naming rule's runtime form).
 *
 * Pin-form note (#1010): the built .d.ts emits each
 * discriminated shape multi-line (one field per line), so
 * the span/block pins below match that emitted formatting
 * exactly instead of the single-line source form.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";
import {
  loadLegalDocumentRuntime,
  renderLegalDocumentToHtml,
} from "../../test/legalDocumentSsr.js";
import { loadInternalDist } from "../../test/internalDist.js";

void test("ProseDocument is not a library component — the page carries the model types", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    dist.ProseDocument,
    undefined,
    "ProseDocument must not be exported — it is composed inside LegalDocumentPage",
  );
  const barrelTypes = readRepoFile("dist/widgets/index.d.ts");
  assert.ok(!barrelTypes.includes("ProseDocument"), "the built barrel must not name it");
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
// The lazy runtime loader and SSR render helper are shared with
// the other LegalDocumentPage contract test — see
// test/legalDocumentSsr.tsx (#587 phase 2).
const loadRuntime = loadLegalDocumentRuntime;
const renderToHtml = renderLegalDocumentToHtml;
const fixture = {
  title: "Terms of Service",
  lastUpdated: "July 22, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/sign-in",
  footerLinks: [
    {
      label: "Privacy Policy",
      href: "/privacy",
    },
    {
      label: "Terms of Service",
      href: "/terms",
    },
  ],
  sections: [
    {
      title: "Using the service",
      blocks: [
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "You agree to the ",
            },
            {
              type: "strong",
              text: "fair use",
            },
            {
              type: "text",
              text: " rules and the ",
            },
            {
              type: "code",
              text: "noindex",
            },
            {
              type: "text",
              text: " directive.",
            },
          ],
        },
        {
          type: "list",
          items: [
            [
              {
                type: "strong",
                text: "Accounts. ",
              },
              {
                type: "text",
                text: "One per person.",
              },
            ],
            [
              {
                type: "text",
                text: "Contact ",
              },
              {
                type: "link",
                label: "legal@example.com",
                href: "mailto:legal@example.com",
              },
              {
                type: "text",
                text: " with questions.",
              },
            ],
          ],
        },
      ],
    },
  ],
};
void test("SSR: the page renders the document's title, sections, spans, and list semantics", async () => {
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
