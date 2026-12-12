/**
 * Tests for UnifiedLandingPageGuestLead (#1032 tranche 9):
 * the guest lead's own contract — the hero title/subtitle
 * render centered, and the sign-in / sign-up CTAs render as
 * real links in that order (primary then secondary), each
 * only when its CTA prop is supplied. The composed page's
 * test pins that the guest variant selects this lead; these
 * pin the lead module itself.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import {
  createDistModuleLoader,
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

type GuestLeadProps = {
  heroTitle?: string;
  heroSubtitle?: string;
  signInCta?: { label: string; href: string };
  signUpCta?: { label: string; href: string };
};
type GuestLeadComponent = (props: GuestLeadProps) => { type: unknown; props: Record<string, unknown> };

const loadLead = createDistModuleLoader("pages/eciperay/UnifiedLandingPageGuestLead", (mod) => ({
  UnifiedLandingPageGuestLead: mod.UnifiedLandingPageGuestLead as GuestLeadComponent,
}));

const loadButton = createSsrLoader((dist) => ({ Button: dist.Button as TestComponent }));

const fullProps: GuestLeadProps = {
  heroTitle: "Hero Title Sentinel",
  heroSubtitle: "Hero subtitle sentinel.",
  signInCta: { label: "Sign In Sentinel", href: "/signin-sentinel" },
  signUpCta: { label: "Sign Up Sentinel", href: "/signup-sentinel" },
};

void test("UnifiedLandingPageGuestLead is exported from its built module", async () => {
  const { UnifiedLandingPageGuestLead } = await loadLead();
  assert.equal(typeof UnifiedLandingPageGuestLead, "function", "the guest lead must be exported");
});

void describe("UnifiedLandingPageGuestLead", () => {
  void test("the CTAs are Button links: sign-in primary first, sign-up secondary second", async () => {
    const { UnifiedLandingPageGuestLead } = await loadLead();
    const { Button } = await loadButton();
    const tree = UnifiedLandingPageGuestLead(fullProps);
    const buttons = findAllByType(tree, Button);
    assert.equal(buttons.length, 2, "both CTAs render");
    assert.equal(buttons[0].props.href, "/signin-sentinel", "sign-in links to its href (#248)");
    assert.equal(buttons[0].props.variant, "primary", "sign-in is the primary action");
    assert.equal(buttons[0].props.children, "Sign In Sentinel");
    assert.equal(buttons[1].props.href, "/signup-sentinel", "sign-up links to its href");
    assert.equal(buttons[1].props.variant, "secondary", "sign-up is the secondary action");
    assert.equal(buttons[1].props.children, "Sign Up Sentinel");
  });

  void test("each CTA renders only when supplied", async () => {
    const { UnifiedLandingPageGuestLead } = await loadLead();
    const { Button } = await loadButton();
    const signInOnly = UnifiedLandingPageGuestLead({
      heroTitle: "T",
      signInCta: fullProps.signInCta,
    });
    const only = findAllByType(signInOnly, Button);
    assert.equal(only.length, 1, "no sign-up button without its CTA");
    assert.equal(only[0].props.href, "/signin-sentinel");
    const neither = UnifiedLandingPageGuestLead({ heroTitle: "T", heroSubtitle: "S" });
    assert.equal(findAllByType(neither, Button).length, 0, "no CTAs, no buttons");
  });

  void test("SSR: hero copy and both CTA links render in order", async () => {
    const { UnifiedLandingPageGuestLead } = await loadLead();
    const Lead = UnifiedLandingPageGuestLead as unknown as TestComponent;
    const html = await renderToHtml(<Lead {...fullProps} />);
    assert.ok(html.includes("Hero Title Sentinel"), "the hero title renders");
    assert.ok(html.includes("Hero subtitle sentinel."), "the hero subtitle renders");
    const signIn = html.indexOf('href="/signin-sentinel"');
    const signUp = html.indexOf('href="/signup-sentinel"');
    assert.ok(signIn !== -1 && signUp !== -1 && signIn < signUp, "sign-in precedes sign-up");
    assert.ok(html.includes("Sign In Sentinel"), "the sign-in label renders");
    assert.ok(html.includes("Sign Up Sentinel"), "the sign-up label renders");
  });
});
