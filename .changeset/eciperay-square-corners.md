---
"@spudly/ui": minor
---

Radii are now theme-level: each brand theme carries its own radius scale, registered on its Tamagui themes as the `$radius*` values components reference, and `createTamaguiConfig` builds its numeric radius token scale from the brand's scale. The Eciperay theme squares its component corners (sm/md/lg/xl steps are 0) while content imagery keeps rounded corners through the new `image` (12px) and `imageSm` (8px) steps, which image-bearing surfaces (Thumbnail, DiscoveryCard, MediaRow) now reference. Memorize's scale is unchanged.
