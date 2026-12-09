---
"@spudly/ui": patch
---

Render `RecipesPage` discovery through `MasonryGrid` on web (#1148, for eciperay #794 tranche 4): the signed-in variant's discovery section and the public variant's catalog now lay the items you already pass in out as `DiscoveryCard`s in the masonry grid — same items, same ranked order, same per-card actions and permalink anchors, and the load-more sentinel, load-more error row, and retry keep working below the grid. While a web discovery section loads, the grid's own varied-height skeleton shows, so loading reads as masonry. On native, both variants keep the list rendering from before, and the own section is unchanged in every variant.
