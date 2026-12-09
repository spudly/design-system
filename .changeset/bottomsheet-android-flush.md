---
"@spudly/ui": patch
---

Fix `BottomSheet` floating above the bottom edge on Android (#1116): the panel surface now renders on a Tamagui `Sheet.Background` inside the sheet container instead of on the container itself. In Tamagui v3 the Background extends one frame height past the frame's bottom edge, so the panel stays flush with the physical bottom of the screen even where Android's fit-mode frame rests short of it — no dimmed page content shows below the sheet. iOS and web rendering is unchanged, and drag-to-dismiss and overlay dismissal still work as before.
