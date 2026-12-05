import type { BigFooterData } from "../../../widgets/content/BigFooter.js";

/**
 * BigFooter fixtures (#410): the footer data objects the page
 * stories pass through each page's `footer` prop, in the shape a
 * real app host supplies. The Eciperay fixture carries the Legal
 * column convention — Privacy, Terms, and "Do Not Sell or Share
 * My Personal Information" (eciperay #408) — as caller data.
 * Storybook socials use the Feather social glyphs the component
 * supports; production hosts ship an empty socialLinks array
 * until they have socials. Hrefs are root-relative story
 * destinations (the fixtures ban external URLs outright).
 */

export const eciperayFooterFixture: BigFooterData = {
  brand: { label: "Eciperay", href: "/", mark: "eciperay" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "Recipes", href: "/recipes" },
        { label: "Meal plans", href: "/meal-plans" },
        { label: "Discover", href: "/discover" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Feedback", href: "/feedback" },
      ],
    },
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
  socialLinks: [
    { label: "Eciperay on Facebook", href: "/social/facebook", icon: "facebook" },
    { label: "Eciperay on Instagram", href: "/social/instagram", icon: "instagram" },
    { label: "Eciperay on Twitter", href: "/social/twitter", icon: "twitter" },
  ],
};
