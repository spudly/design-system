import type { LegalDocumentPageProps } from "../../eciperay/LegalDocumentPage.js";

import { legalFooterFixture } from "./legalFooterFixture.js";

export const legalPrivacyFixture: LegalDocumentPageProps = {
  title: "Privacy Policy",
  lastUpdated: "July 22, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: legalFooterFixture,
  sections: [
    {
      title: "Information we collect",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Eciperay collects the information you give us when you " },
            { type: "strong", text: "create an account" },
            { type: "text", text: " and save recipes, including:" },
          ],
        },
        {
          type: "list",
          items: [
            [
              { type: "strong", text: "Account details." },
              { type: "text", text: " Your name and email address." },
            ],
            [
              { type: "strong", text: "Your content." },
              { type: "text", text: " Recipes, meal plans, and notes you save." },
            ],
            [
              { type: "strong", text: "Usage data." },
              { type: "text", text: " Which features you use, so we can improve them." },
            ],
          ],
        },
      ],
    },
    {
      title: "Search engines",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Private pages carry a " },
            { type: "code", text: "noindex" },
            { type: "text", text: " directive so search engines do not list them." },
          ],
        },
      ],
    },
    {
      title: "Contact us",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Questions about this policy? Email us at " },
            { type: "link", label: "legal@example.com", href: "mailto:legal@example.com" },
            { type: "text", text: " and we will reply within a few days." },
          ],
        },
      ],
    },
  ],
};
