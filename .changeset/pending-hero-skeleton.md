---
"@spudly/ui": minor
---

RecipeDetailPage: a hero image the host is still producing now renders a loading skeleton in the hero slot — the overview gains `isImagePending` and a host-supplied `imageAspectRatio`, the skeleton holds a box at that ratio (or the hero frame's existing 4:3 fallback shape when the host supplies none), and the arrived image renders through Thumbnail at the same supplied ratio so the swap shifts nothing. Thumbnail's hero variant gains an optional host-supplied `aspectRatio` that holds the frame at that ratio from the first render instead of measuring the loaded image.
