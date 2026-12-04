/**
 * Contract tests for BigFooter and BigFooterShell (#320, #410,
 * #465–#467, #547, #688, #729, #857).
 *
 * Converted from source scans to runtime checks in #981: the
 * footer's contracts are asserted on the SSR-rendered output
 * (brand, columns, store and social anchors, their order, the
 * shell rendering the footer only when footer data is
 * supplied, a page rendering its footer from the footer prop)
 * and on the built type surface (the BigFooterData shape, the
 * brand's lack of a logo slot, the store discriminator, the
 * shell's header prop — built-artifact reads). Deleted: the
 * PublicFrameFooter file-absence check (file absence is not a
 * runtime contract), the every-page footer enumeration scan
 * and the per-page scroll-mode composition scans
 * (page-composition scans — the footer composition is asserted
 * here by rendering BigFooter and a page, and each page's own
 * shell mode is pinned by that page's tests), the shell branch
 * ordering / ScrollView-count source pins (branch structure is
 * not observable from rendered output; the observable contract
 * — footer renders iff data is supplied — is asserted below),
 * the styled-geometry pins (column basis, band fill token,
 * $onPrimary ink counts, badge SVG geometry — styled-component
 * geometry and bundled artwork internals, not observable from
 * rendered output under the harness's SVG stub), and the story
 * fixture scan (fixture data, not a runtime contract).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ComponentType, ReactNode } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, loadVoiceRuntime } from "../../../test/ssrRuntime.js";

type TestComponent = ComponentType<Record<string, unknown>>;
type TestRuntime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  BigFooter: TestComponent;
  BigFooterShell: TestComponent;
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
};

void test("BigFooter is internal — not exported from the built widgets barrel or the package (#298)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    dist.BigFooter,
    undefined,
    "BigFooter must not be exported from the internal widgets barrel",
  );
  assert.equal(dist.PublicFrameFooter, undefined, "PublicFrameFooter is retired (#410)");
  const pagesTypes = readRepoFile("dist/pages/index.d.ts");
  assert.match(pagesTypes, /type BigFooterData/, "the footer data types are the pages contract");
  assert.ok(!pagesTypes.includes("BigFooter,"), "the component itself is not a package export");
});

void test("the built type surface carries the footer data model", () => {
  const types = readRepoFile("dist/widgets/content/BigFooter.d.ts");
  assert.match(types, /type BigFooterData = \{/);
  assert.match(types, /brand: BigFooterBrand;/);
  assert.match(types, /columns: BigFooterColumn\[\];/);
  assert.match(types, /storeLinks: BigFooterStoreLink\[\];/);
  assert.match(types, /socialLinks: BigFooterSocialLink\[\];/);
  // The store discriminator (#466): each store link names its store.
  assert.match(types, /type BigFooterStore = "app-store" \| "google-play";/);
  assert.match(types, /store: BigFooterStore;/);
  // The shell's header data (#857) and scroll modes are props of
  // the built shell surface.
  assert.match(types, /type BigFooterShellHeader = \{/);
  assert.match(types, /header\?: BigFooterShellHeader \| undefined;/);
  assert.match(
    types,
    /type BigFooterShellScrollMode = "shell" \| "content" \| "nested" \| "overlay";/,
  );
});

void test("BigFooterBrand carries no logo slot — brand identity is data only (#688)", () => {
  const types = readRepoFile("dist/widgets/content/BigFooter.d.ts");
  const brand = /type BigFooterBrand = \{([\s\S]*?)\};/.exec(types);
  assert.ok(brand, "BigFooterBrand must be a type export of the built module");
  assert.ok(!brand[1].includes("logo"), "the brand type must not carry a logo slot (#688)");
});

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<
      string,
      unknown
    >;
    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      BigFooter: footerModule.BigFooter as TestComponent,
      BigFooterShell: footerModule.BigFooterShell as TestComponent,
      VoiceProvider: VoiceProvider as TestComponent,
      fixtureVoice,
    };
  })();
  return runtimePromise;
}
const footerData = {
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
void test("SSR: BigFooter renders brand, columns, store and social links as anchors", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooter footer={footerData} />
    </TamaguiProvider>,
  );
  for (const [label, href] of [
    ["Privacy Policy", "/privacy"],
    ["Terms of Service", "/terms"],
    ["Do Not Sell or Share My Personal Information", "/do-not-sell-or-share"],
    ["Download on the App Store", "/app-store"],
  ] as const) {
    assert.ok(html.includes(label), `${label} renders`);
    assert.ok(new RegExp(`<a [^>]*href="${href}"`).test(html), `${label} is an anchor to ${href}`);
  }
  assert.ok(html.includes("Eciperay"), "the brand wordmark renders");
  const socialAnchor = /<a [^>]*href="\/social\/facebook"[^>]*>/.exec(html)?.[0];
  assert.ok(socialAnchor, "the social link renders as an anchor to its href");
  assert.ok(
    socialAnchor.includes('aria-label="Eciperay on Facebook"'),
    "the social anchor carries its accessible name as aria-label",
  );
  assert.ok(!html.includes("<button"), "footer navigation is links, never buttons (#466)");
});
void test("SSR: the side column renders after the link columns, store links above socials (#467)", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooter footer={footerData} />
    </TamaguiProvider>,
  );
  const columnAt = html.indexOf('href="/privacy"');
  const storeAt = html.indexOf('href="/app-store"');
  const socialAt = html.indexOf('href="/social/facebook"');
  assert.ok(columnAt !== -1 && storeAt > columnAt, "the side column follows the link columns");
  assert.ok(socialAt > storeAt, "social links render below the store links in the side column");
});
void test("SSR: nothing app-specific is hardcoded — the footer renders caller data only (#320)", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooter
        footer={{
          brand: { label: "Memorize", href: "/home" },
          columns: [
            {
              title: "About",
              links: [{ label: "Our story", href: "/story" }],
            },
          ],
          storeLinks: [],
          socialLinks: [],
        }}
      />
    </TamaguiProvider>,
  );
  assert.ok(html.includes("Memorize"), "the caller-supplied brand renders");
  assert.ok(html.includes("Our story"), "the caller-supplied column renders");
  assert.ok(!html.includes("Eciperay"), "no app name is baked in");
  assert.ok(!html.includes("Privacy"), "no legal labels are baked in");
  assert.ok(!html.includes("/privacy"), "no routes are baked in");
});
void test("SSR: the shell renders the footer only when footer data is supplied", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooterShell } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const withFooter = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooterShell footer={footerData}>
        <span>Page body</span>
      </BigFooterShell>
    </TamaguiProvider>,
  );
  assert.ok(withFooter.includes("Page body"), "the shell renders its children");
  assert.ok(
    withFooter.includes("Do Not Sell or Share My Personal Information"),
    "the shell renders the footer from the footer data",
  );
  const withoutFooter = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooterShell>
        <span>Page body</span>
      </BigFooterShell>
    </TamaguiProvider>,
  );
  assert.ok(withoutFooter.includes("Page body"), "the shell still renders its children");
  assert.ok(
    !withoutFooter.includes("Do Not Sell or Share My Personal Information"),
    "no footer data, no footer band",
  );
});
void test("SSR: an exported page renders its footer from the footer prop", async () => {
  const {
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
  } = await loadRuntime();
  const signInModule = (await import("../../../dist/pages/eciperay/SignInPage.js")) as Record<
    string,
    unknown
  >;
  const SignInPage = signInModule.SignInPage as TestComponent;
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>
        <SignInPage
          email=""
          password=""
          onEmailChange={() => {
            /* noop */
          }}
          onPasswordChange={() => {
            /* noop */
          }}
          onSubmit={() => {
            /* noop */
          }}
          signUpHref="/signup"
          forgotPasswordHref="/forgot-password"
          footer={footerData}
        />
      </VoiceProvider>
    </TamaguiProvider>,
  );
  assert.ok(
    html.includes("Do Not Sell or Share My Personal Information"),
    "the page renders its BigFooter legal column",
  );
  assert.ok(
    new RegExp(`<a [^>]*href="/do-not-sell-or-share"`).test(html),
    "the page footer's legal link is an anchor",
  );
});
void describe("bigFooterBrandWordmark", () => {
  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
      const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<
        string,
        unknown
      >;
      return {
        React,
        renderToString,
        TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
        baseTheme: dist.baseTheme,
        BigFooter: footerModule.BigFooter as TestComponent,
        BigFooterShell: footerModule.BigFooterShell as TestComponent,
        VoiceProvider: undefined as unknown as TestComponent,
        fixtureVoice: undefined,
      };
    })();
    return runtimePromise;
  }
  const baseFooter = {
    brand: {
      label: "Eciperay",
      href: "/",
    },
    columns: [],
    storeLinks: [],
    socialLinks: [],
  };
  void test("SSR: the text wordmark renders inside the brand link, named by the brand label (#688)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter footer={baseFooter} />
      </TamaguiProvider>,
    );
    const anchor = /<a [^>]*href="\/"[^>]*>/.exec(html)?.[0];
    assert.ok(anchor, "the brand renders as an anchor to the brand href");
    assert.ok(
      anchor.includes('aria-label="Eciperay"'),
      "the brand anchor carries the brand label as its accessible name",
    );
    assert.ok(html.includes(">Eciperay<"), "the text wordmark renders");
  });
});
void describe("bigFooterStoreBadges", () => {
  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
      const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<
        string,
        unknown
      >;
      return {
        React,
        renderToString,
        TamaguiProvider: TamaguiProvider as TestComponent,
        createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
        baseTheme: dist.baseTheme,
        BigFooter: footerModule.BigFooter as TestComponent,
        BigFooterShell: footerModule.BigFooterShell as TestComponent,
        VoiceProvider: undefined as unknown as TestComponent,
        fixtureVoice: undefined,
      };
    })();
    return runtimePromise;
  }
  const baseFooter = {
    brand: {
      label: "Eciperay",
      href: "/",
    },
    columns: [],
    socialLinks: [],
  };
  void test("SSR: each store link renders as an anchor with its href and accessible name (#466)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter
          footer={{
            ...baseFooter,
            storeLinks: [
              {
                label: "Download on the App Store",
                href: "/app-store",
                store: "app-store",
              },
              {
                label: "Get it on Google Play",
                href: "/google-play",
                store: "google-play",
              },
            ],
          }}
        />
      </TamaguiProvider>,
    );
    for (const [label, href] of [
      ["Download on the App Store", "/app-store"],
      ["Get it on Google Play", "/google-play"],
    ] as const) {
      const anchor = new RegExp(`<a [^>]*href="${href}"[^>]*>`).exec(html)?.[0];
      assert.ok(anchor, `the ${label} store link is an anchor to ${href}`);
      assert.ok(
        anchor.includes(`aria-label="${label}"`),
        `the ${label} anchor carries the label as its accessible name`,
      );
    }
  });
  void test("SSR: an empty storeLinks array renders no store section (#466)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter
          footer={{
            ...baseFooter,
            storeLinks: [],
          }}
        />
      </TamaguiProvider>,
    );
    assert.ok(!html.includes("/app-store"), "no App Store link renders");
    assert.ok(!html.includes("/google-play"), "no Google Play link renders");
    assert.ok(!html.includes("Download on the App Store"), "no App Store badge renders");
    assert.ok(!html.includes("Get it on Google Play"), "no Google Play badge renders");
  });
});
