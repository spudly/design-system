/** Install banner data (#879): Memorize's mobile-app prompt as the host passes it (#979 tranche 4). */
export const memorizeInstallBannerFixture = {
  message: "Get the Memorize app for daily review reminders.",
  links: [
    { label: "Download on the App Store", href: "/get-the-app" },
    { label: "Get it on Google Play", href: "/get-the-app" },
  ],
  onDismiss: () => {
    /* noop */
  },
};
