---
"@spudly/ui": patch
---

RatingStars: the `outlined` glyph treatment now draws each star as a filled SVG polygon with a real dark stroke (gray10, round joins) instead of the previous zero-offset text-shadow that only simulated an outline (#1087). Outlined stars — including the single collapsed unrated star — render with a crisp stroke and no drop shadow, staying legible over light and dark hero photos on web and native. A new `Outlined` story shows the row over light and dark bands.
