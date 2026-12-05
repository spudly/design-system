/** Consent banner data (#879): the analytics-consent copy as the hosts pass it — shared by the shell/landing stories (#979 tranche 4). */
export const shellConsentBannerFixture = {
  messageBeforeLink: "We use cookies and analytics as described in our",
  linkLabel: "privacy policy",
  linkHref: "/privacy",
  messageAfterLink: ".",
  onAccept: () => {
    /* noop */
  },
  onDecline: () => {
    /* noop */
  },
};
