import { useEffect } from "react";
import { Linking as RNLinking, View } from "react-native";
import { useFonts } from "expo-font";
import * as Linking from "expo-linking";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import StorybookUIRoot from "./Storybook";
import { createStoryLinkOpenURL, type OpenURL } from "./storyLinks";

// expo-linking's types do not resolve under the side-by-side TS 7 /
// TS 6 project service (#902 burn-down): every member reads as an
// error type. Pin the exact surface this host uses behind a typed
// view of the module; the runtime object is unchanged.
type ParsedLink = {
  hostname: string | null;
  path?: string | null;
  queryParams?: Record<string, unknown> | null;
};
type ExpoLinkingApi = {
  createURL: (path: string) => string;
  parse: (url: string) => ParsedLink;
  getInitialURL: () => Promise<string | null>;
  addEventListener: (
    type: "url",
    listener: (event: { url: string }) => void,
  ) => { remove: () => void };
};
const ExpoLinking = Linking as unknown as ExpoLinkingApi;

// Story link routing (#300 — see storyLinks.ts): wrap the
// platform Linking.openURL, the call Tamagui's Anchor makes for
// every href press, so scheme-less app paths from stories route
// to this host's browse URL instead of rejecting. The browse URL
// comes from expo-linking's createURL so it matches how the host
// was started: spudlyds://browse in a native build, the
// exp://…/--/browse form in Expo Go (which registers no custom
// scheme). Installed at module scope so it is in place before
// any story renders.
const rnLinking = RNLinking as unknown as { openURL: OpenURL };
rnLinking.openURL = createStoryLinkOpenURL(
  rnLinking.openURL.bind(rnLinking),
  ExpoLinking.createURL("browse"),
);

// A browse URL carrying a `path` is a story link press that the
// storyLinks.ts wrap routed back to this host (#300): log the
// path the story originally carried, so a press while browsing
// on-device leaves a visible trace instead of a rejected
// openURL promise.
function logStoryLink(url: string) {
  const parsed = ExpoLinking.parse(url);
  const path = parsed.queryParams?.path;
  const isBrowse = parsed.hostname === "browse" || parsed.path === "browse";
  if (isBrowse && typeof path === "string") {
    // eslint-disable-next-line no-console -- story-link press trace: the on-device log is the visible channel for a routed press (#300)
    console.log(`DS LINK ${path}`);
  }
}

function useStoryLinkLog() {
  useEffect(() => {
    let cancelled = false;
    void ExpoLinking.getInitialURL().then((url) => {
      if (!cancelled && url) logStoryLink(url);
    });
    const sub = ExpoLinking.addEventListener("url", ({ url }) => {
      logStoryLink(url);
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);
}

export default function App() {
  // The library's font contract: apps register faces under these
  // exact names (see src/tokens/typography.ts — the UiSans static
  // per-weight faces for body in every theme, "Alegreya" for Quiet
  // Dawn verse text). The UiSans faces are static instances of the
  // brand's Raleway variable font, renamed because Raleway's OFL
  // license reserves its name against modified versions; one file
  // per weight: a single variable registration left the medium
  // weight to Android's numeric resolution, which rendered it
  // nondeterministically (#326).
  // Expo useFonts asset registration: Metro requires static require()
  // calls for font assets — there is no import form for .ttf modules.
  /* eslint-disable @typescript-eslint/no-require-imports -- Expo useFonts asset registration: Metro requires static require() calls for font assets; there is no import form for .ttf modules. */
  // expo-font's types likewise do not resolve under the TS 7 / TS 6
  // project service (#902 burn-down); pin useFonts' contract here.
  const [fontsLoaded, fontError] = (
    useFonts as unknown as (map: Record<string, number>) => [boolean, Error | null]
  )({
    UiSans: require("./assets/fonts/UiSans.ttf") as number,
    "UiSans-Medium": require("./assets/fonts/UiSans-Medium.ttf") as number,
    "UiSans-SemiBold": require("./assets/fonts/UiSans-SemiBold.ttf") as number,
    "UiSans-Bold": require("./assets/fonts/UiSans-Bold.ttf") as number,
    Alegreya: require("./assets/fonts/Alegreya.ttf") as number,
  });
  /* eslint-enable @typescript-eslint/no-require-imports -- end of the useFonts asset-require block above. */
  useStoryLinkLog();

  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- boolean readiness: fontsLoaded=false must fall through to the fontError check; ?? would keep false.
  const ready = fontsLoaded || fontError !== null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {ready ? <StorybookUIRoot /> : <View style={{ flex: 1 }} />}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
