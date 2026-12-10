---
"@spudly/ui": major
---

Burn down the `spudly/no-literals` ESLint warnings in CandidateList (#1041): the widget's Activate action text and its accessible name now read from a new `candidateList` voice slot (`activateLabel` plus an `activateAccessibilityLabel` formatter that builds the name from the candidate's label), supplied through the voice/copy system instead of hard-coded JSX literals. Apps must supply the new `candidateList` voice slot through VoiceProvider; Storybook's fixture voice carries the same strings the widget previously hard-coded ("Activate" and "Activate <candidate label>"), so rendered output is unchanged.
