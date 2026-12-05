import { useState } from "react";
import type { ReactNode } from "react";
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
export function SubmissionsReadout({ submissions }: { submissions: number }): ReactNode {
  return <Text>Submissions: {submissions}</Text>;
}

/** The view stories' max-width stack + submissions readout. */
export function AuthFormStoryStack({
  submissions,
  children,
}: {
  submissions: number;
  children: ReactNode;
}): ReactNode {
  return (
    <YStack maxWidth={430}>
      {children}
      <SubmissionsReadout submissions={submissions} />
    </YStack>
  );
}
