---
"@spudly/ui": patch
---

Fix DiscoveryCard's overlay action buttons being hard to read over photos (#1257): the save / not-interested / hide icon buttons no longer sit directly on the photo as borderless brand-colored glyphs whose contrast depended on the image behind them. The row now renders on a shared translucent light pill chip with a soft shadow, and the resting buttons use dark neutral glyphs, so all three actions stay legible over light, dark, and busy photos alike. A pressed action keeps its filled selected treatment, and the chip wraps the row with a small rim (4dp above and below the buttons, 8dp at the ends) so a pressed action's filled button sits fully inside the pill instead of overflowing its curved ends.
