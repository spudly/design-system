import type { BigFooterData } from "../../../widgets/content/BigFooter.js";

export const memorizeFooterFixture: BigFooterData = {
  brand: { label: "Memorize", href: "/" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "My verses", href: "/my-verses" },
        { label: "Search verses", href: "/search" },
        { label: "Review", href: "/review" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ],
  storeLinks: [
    { label: "Download on the App Store", href: "/app-store", store: "app-store" },
    { label: "Get it on Google Play", href: "/google-play", store: "google-play" },
  ],
  socialLinks: [
    { label: "Memorize on YouTube", href: "/social/youtube", icon: "youtube" },
    { label: "Memorize on GitHub", href: "/social/github", icon: "github" },
  ],
};
