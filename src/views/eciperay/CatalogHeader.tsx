import type { ReactNode } from "react";

import { LoadingScope, useLoadingScope } from "../../contexts/LoadingScope.js";
import { Text } from "../../widgets/data/Text.js";
import { TextSkeleton } from "../../widgets/feedback/TextSkeleton.js";
import { Col } from "../../widgets/layout/Col.js";

export type CatalogHeaderProps = {
  /** The catalog's title, rendered as the list header's heading. */
  title: string;
  /** The header's controls, composed in as children when the
   * catalog has any (the filters bar that used to render here
   * was removed in the #973 rework — filtering now lives in the
   * search query's syntax qualifiers). */
  children?: ReactNode;
  /** Loading state (#278): the title renders as a text
   * skeleton at the heading variant's size (3xl), and the
   * children render inside a loading scope so a child that
   * skeletonizes itself can do so. An enclosing composite's
   * LoadingScope can also put the header into this state
   * without prop-drilling. */
  loading?: boolean;
};

/**
 * A catalog list's header (#119): the catalog's title above its
 * controls, rendered as the list's header so the two scroll
 * with the items (the #188 catalog structure — BoundedList's
 * header slot). The header's rhythm — the title-to-controls gap —
 * is owned here as a Col at gap l (#746; the insets around the
 * header belong to the composing list/page); the title is
 * the page's copy and any controls are composed in as children.
 * Extracted from DiscoverPage for the #119 page de-styling
 * program.
 */
export function CatalogHeader({ children, title, loading = false }: CatalogHeaderProps) {
  const showSkeleton = useLoadingScope(loading);
  return (
    <Col gap="l">
      {showSkeleton ? (
        <TextSkeleton size="3xl" lines={1} />
      ) : (
        <Text variant="heading">{title}</Text>
      )}
      <LoadingScope active={showSkeleton}>{children}</LoadingScope>
    </Col>
  );
}
