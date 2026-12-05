/** Install banner data (#879): Eciperay's mobile-app prompt as the host passes it (#979 tranche 4). */
export const eciperayInstallBannerFixture = {
  message: "Get the Eciperay app for the best cooking experience.",
  links: [
    { label: "Download on the App Store", href: "/get-the-app" },
    { label: "Get it on Google Play", href: "/get-the-app" },
  ],
  onDismiss: () => {
    /* noop */
  },
};
