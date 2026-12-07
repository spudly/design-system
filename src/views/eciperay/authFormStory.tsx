import { useState } from "react";
import type { ReactNode } from "react";
// eslint-disable-next-line design-system/no-page-styling -- story-only scaffolding, not a shipped view; sizes the story canvas with tamagui directly
import { YStack } from "tamagui";

import { Text } from "../../widgets/data/Text.js";

/**
 * Shared controlled-demo scaffolding for the auth form/page
 * stories (#979 final tranche): every auth story's wrapper
 * holds the loading state (seeded from its `loading` prop),
 * counts submissions, and shows the count in a readout, so a
 * tester can confirm a repeat submit while loading does not
 * submit again. The field state stays with each story's own
 * wrapper — only this submit/loading/readout core is shared.
 */
export function useAuthFormDemo(initialLoading = false): {
  loading: boolean;
  submissions: number;
  onSubmit: () => void;
} {
  const [loading, setLoading] = useState(initialLoading);
  const [submissions, setSubmissions] = useState(0);
  return {
    loading,
    submissions,
    onSubmit: () => {
      setSubmissions((count) => count + 1);
      setLoading(true);
    },
  };
}

/** The "Submissions: N" readout under an auth story's form. */
export function SubmissionsReadout({
  submissions,
}: {
  /** How many times the story's form has been submitted, rendered as the "Submissions: N" readout. */
  submissions: number;
}): ReactNode {
  return <Text>Submissions: {submissions}</Text>;
}

/** The view stories' max-width stack + submissions readout. */
export function AuthFormStoryStack({
  submissions,
  children,
}: {
  /** The story's submission count, forwarded to the SubmissionsReadout under the form. */
  submissions: number;
  /** The auth form the story renders inside the max-width stack, above the submissions readout. */
  children: ReactNode;
}): ReactNode {
  return (
    // eslint-disable-next-line design-system/no-direct-stacks -- story-only canvas column; no layout stack is needed for a single max-width story frame
    <YStack maxWidth={430}>
      {children}
      <SubmissionsReadout submissions={submissions} />
    </YStack>
  );
}
