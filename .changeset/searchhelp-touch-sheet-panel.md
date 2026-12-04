---
"@spudly/ui": patch
---

Fix the SearchHelpPopover rendering its search-syntax help as unpositioned bare text on touch-capable web (#995). On any touch-capable browser (mobile web included) the popover adapts its help into a bottom sheet, but the sheet had no container — the Tamagui v3 part that carries the sheet's panel surface and frame sizing — so the help spilled over the page with no background, border, or panel. The sheet now wraps its contents in a styled Sheet.Container with the DS surface fill, border, and top-corner radius, and fits its height to the help content instead of snapping to a fixed fraction of the screen. The non-touch floating popover is unchanged.
