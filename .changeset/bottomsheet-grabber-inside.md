---
"@spudly/ui": patch
---

BottomSheet: the grabber (drag handle) bar now renders inside the sheet — as the first child of the sheet container, within the panel's own top surface — instead of outside the sheet above its top edge (#1088). It remains a Sheet.Handle, so drag-to-dismiss behavior is unchanged.
