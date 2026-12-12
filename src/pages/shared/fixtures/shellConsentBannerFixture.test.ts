/** Per-module test for shellConsentBannerFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Banner = {
  messageBeforeLink: string;
  linkLabel: string;
  linkHref: string;
  messageAfterLink: string;
  onAccept: () => void;
  onDecline: () => void;
};
const { shellConsentBannerFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/shellConsentBannerFixture.js"
)) as { shellConsentBannerFixture: Banner };

void test("shellConsentBannerFixture copy reassembles around the privacy link", () => {
  const banner = shellConsentBannerFixture;
  assert.equal(
    `${banner.messageBeforeLink} ${banner.linkLabel}${banner.messageAfterLink}`,
    "We use cookies and analytics as described in our privacy policy.",
  );
  assert.equal(banner.linkHref, "/privacy");
});

void test("shellConsentBannerFixture accept and decline handlers are noops", () => {
  assert.doesNotThrow(() => {
    shellConsentBannerFixture.onAccept();
  });
  assert.doesNotThrow(() => {
    shellConsentBannerFixture.onDecline();
  });
});
