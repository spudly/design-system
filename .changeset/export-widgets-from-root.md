---
"@spudly/ui": minor
---

Export all widgets from the @spudly/ui package root (#1150): the root entry now re-exports the widgets barrel, so hosts migrating pages in (Stephen's #1137 direction) can import the widgets those pages compose — Button, Card, Alert, BackLink, BlankWord, ScreenContainer, StepDots, Text, VerseText, MasonryGrid, and the rest of the widget layer — directly from `@spudly/ui`. Additive only; existing page exports are unchanged.
