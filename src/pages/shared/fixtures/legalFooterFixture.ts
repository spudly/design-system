import type { LegalDocumentPageProps } from "../../eciperay/LegalDocumentPage.js";

/**
 * Legal document fixtures for LegalDocumentPage (#170): two short
 * documents in the real pages' shape — the privacy policy and the
 * terms are the same page driven by different content props. The
 * copy is fixture prose written for the stories (the real legal
 * text is app content and stays app-side); the structure mirrors
 * the real documents: paragraphs mixing plain, strong, and code
 * spans, bullet lists whose items lead with a strong phrase, and a
 * mailto link span mid-sentence in the contact section. Dates are
 * fixed literals per the fixture rules above.
 */
export const legalFooterFixture: LegalDocumentPageProps["footer"] = {
  brand: { label: "Eciperay", href: "/", mark: "eciperay" },
  columns: [
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        {
          label: "Do Not Sell or Share My Personal Information",
          href: "/do-not-sell-or-share",
        },
      ],
    },
  ],
  storeLinks: [
    { label: "Download on the App Store", href: "/app-store", store: "app-store" },
    { label: "Get it on Google Play", href: "/google-play", store: "google-play" },
  ],
  socialLinks: [],
};
