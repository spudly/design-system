import AsyncStorage from "@react-native-async-storage/async-storage";

import { view } from "./.rnstorybook/storybook.requires";

// The full on-device Storybook UI (story list, on-device addons),
// driven by the same `view` App.tsx mounts.
//
// Chromatic's React Native visual testing drives Storybook over
// WebSockets (design-system #302): the Chromatic CLI sets the
// STORYBOOK_* environment variables and their EXPO_PUBLIC_-prefixed
// equivalents when it builds the app, and the options below turn that
// into the websocket configuration Chromatic's docs require. When the
// variables are unset (ordinary local browsing) websockets stay off
// and the UI behaves exactly as before.
const asyncStorage = AsyncStorage as unknown as {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

const StorybookUIRoot = view.getStorybookUI({
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- the process global's type cannot be resolved in the root lint program since the Storybook 11 bump (the #902 side-by-side TS setup, as in index.ts); the env values here are only string-compared or defaulted.
  enableWebsockets: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- an empty-string env var must fall back to the default host; ?? would keep "". The unsafe disables are for the unresolvable process type above.
  host: process.env.EXPO_PUBLIC_STORYBOOK_WEBSOCKET_HOST || "localhost",
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access -- an empty-string env var must fall back to the default port; ?? would keep "". The unsafe disables are for the unresolvable process type above.
  port: Number.parseInt(process.env.EXPO_PUBLIC_STORYBOOK_WEBSOCKET_PORT || "7007", 10),
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- the unresolvable process type above; the env value is only string-compared.
  secured: process.env.EXPO_PUBLIC_STORYBOOK_WEBSOCKET_SECURED === "true",
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- the unresolvable process type above; the env value is only string-compared.
  onDeviceUI: process.env.EXPO_PUBLIC_STORYBOOK_DISABLE_UI !== "true",
  shouldPersistSelection: true,
  storage: {
    getItem: (key: string) => asyncStorage.getItem(key),
    setItem: (key: string, value: string) => asyncStorage.setItem(key, value),
  },
});


export default StorybookUIRoot;