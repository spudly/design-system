import type { LegalDocumentPageProps } from "../../eciperay/LegalDocumentPage.js";

import { legalFooterFixture } from "./legalFooterFixture.js";

export const legalTermsFixture: LegalDocumentPageProps = {
  title: "Terms of Service",
  lastUpdated: "June 18, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: legalFooterFixture,
  sections: [
    {
      title: "Using Eciperay",
      blocks: [
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "By using Eciperay you agree to these terms. You may use the service to store and share your own recipes, and you are responsible for your account activity.",
            },
          ],
        },
        {
          type: "list",
          items: [
            [
              { type: "strong", text: "Your recipes stay yours." },
              { type: "text", text: " You keep ownership of the content you save." },
            ],
            [
              { type: "strong", text: "Be considerate." },
              { type: "text", text: " Do not upload content that infringes others' rights." },
            ],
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
            { type: "text", text: "Questions about these terms? Email us at " },
            { type: "link", label: "legal@example.com", href: "mailto:legal@example.com" },
            { type: "text", text: "." },
          ],
        },
      ],
    },
  ],
};
