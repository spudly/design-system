/**
 * Shared BigFooter test data (#979 tranche 4): the Eciperay
 * footer literal the BigFooter and public-frame suites render —
 * one Legal column, one store link, one social link.
 */
export const bigFooterTestData = {
  brand: {
    label: "Eciperay",
    href: "/",
  },
  columns: [
    {
      title: "Legal",
      links: [
        {
          label: "Privacy Policy",
          href: "/privacy",
        },
        {
          label: "Terms of Service",
          href: "/terms",
        },
        {
          label: "Do Not Sell or Share My Personal Information",
          href: "/do-not-sell-or-share",
        },
      ],
    },
  ],
  storeLinks: [
    {
      label: "Download on the App Store",
      href: "/app-store",
      store: "app-store",
    },
  ],
  socialLinks: [
    {
      label: "Eciperay on Facebook",
      href: "/social/facebook",
      icon: "facebook",
    },
  ],
};
