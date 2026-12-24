import { createTamaguiConfig } from "./src/tamagui.config.js";
import { eciperayTheme } from "./src/themes/eciperay.js";

// The configuration whose CSS ships as @spudly/ui/styles/eciperay.css (#1254, renamed per-brand in #1260):
// built with the same factory the consuming apps use, from the
// Eciperay (Warm Harvest) brand theme — the configuration the
// 2026-12-18 extraction spike measured (12,139 B raw; generating from
// this module reproduces the spike artifact byte-for-byte). The
// generated CSS is the configuration layer (theme variables, tokens,
// fonts, media queries, base View/Text/DOM rules); the brands share
// all of it except the theme-variable values, which are this brand's.
export const tamaguiConfig = createTamaguiConfig(eciperayTheme);
