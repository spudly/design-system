---
"@spudly/ui": patch
---

Fix `BottomSheet` floating above the bottom edge on mobile web (#1116): the panel surface now renders on a Tamagui `Sheet.Background` inside the sheet container instead of on the container itself. On web the Background extends past the frame's bottom edge by the largest viewport height, so the panel stays flush with the visual bottom of the screen when mobile Chrome hides its URL bar on scroll and the fit-mode frame rests short of it — no dimmed page content shows below the sheet. Native rendering is unchanged, and drag-to-dismiss and overlay dismissal still work as before.
