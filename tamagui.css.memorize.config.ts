import { createTamaguiConfig } from "./src/tamagui.config.js";
import { memorizeTheme } from "./src/themes/index.js";

// The configuration whose CSS ships as @spudly/ui/styles/memorize.css
// (#1260): built with the same factory the consuming apps use, from
// the Memorize (Quiet Dawn) brand theme. Selected by
// tools/buildStylesCss.ts through tamagui.build.ts's
// TAMAGUI_CSS_CONFIG override; the default configuration
// (tamagui.css.config.ts, Eciperay / Warm Harvest) ships as
// @spudly/ui/styles.css and is unchanged. The generated CSS is the
// configuration layer (theme variables, tokens, fonts, media
// queries, base View/Text/DOM rules); the brands share all of it
// except the theme-variable values, which are this brand's.
export const tamaguiConfig = createTamaguiConfig(memorizeTheme);
