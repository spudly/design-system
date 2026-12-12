import { registerRootComponent } from "expo";

import App from "./App";

// eslint-disable-next-line @typescript-eslint/no-unsafe-call -- expo's registerRootComponent type does not resolve under the side-by-side TS setup (#902); the call itself is expo's documented entry registration
registerRootComponent(App);
