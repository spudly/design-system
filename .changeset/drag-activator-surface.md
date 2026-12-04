---
"@spudly/ui": minor
---

Add the drag-activator surface (#983). `DragActivatorView` is exported from the package root as a named exception of the #671/#876/#982 kind: it renders the activator button for reorderable rows — button reset, grab cursor (grabbing while a drag is in flight), the DS grip centered in the surface, and touch-action none — and accepts the drag-state values as semantic props (`dragTransform`, `dragTransition`, `dragOpacity`, `isDragging`), with no styling props. Hosts keep drag behavior: their drag library's activator attributes and listeners forward untouched through `activatorProps`, and no drag library enters the DS. Eciperay's MealPlanDrag and SortableDragHandle (eciperay#815) can now mount the activator from @spudly/ui and delete their inline styles and per-file `no-page-styling` overrides. New `DragActivatorView` stories (Default, CustomLabel, Dragging) and contract tests pin the surface.
