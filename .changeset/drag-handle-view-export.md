---
"@spudly/ui": minor
---

`DragHandleView` (and its `DragHandleViewProps` type) is now exported from the package root, following the same named-exception pattern as the sortable row views and `FeedbackBubbleView`. Hosts can render the DS drag-handle grip inside their own drag activators (dnd-kit on web, DraggableFlatList on native) while keeping only the drag bindings host-side.
