/** Shared harness for the per-module tests split from proseDocument.test.tsx (#1103). */
import "./registerSvgStub.js";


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


// The lazy runtime loader and SSR render helper are shared with
// the other LegalDocumentPage contract test — see
// test/legalDocumentSsr.tsx (#587 phase 2).


export const fixture = {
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


export {loadLegalDocumentRuntime as loadRuntime, renderLegalDocumentToHtml as renderToHtml} from "./legalDocumentSsr.js";