import { tagColorNames, type TagColorName } from "../../../themes/tagColors.js";
import type { TagsPageTag } from "../../eciperay/TagsPage.js";

/**
 * Tags fixture (#126): tag view-models plus the selectable swatch
 * palette, which crosses as a prop in token names (#207 — the
 * canonical `tagColorNames` list).
 */
export const tagsFixture: { tags: TagsPageTag[]; colorOptions: TagColorName[] } = {
  tags: [
    { id: "tag-1", name: "Weeknight", color: "green" },
    { id: "tag-2", name: "Comfort food", color: "orange" },
    { id: "tag-3", name: "Freezer-friendly", color: "blue" },
  ],
  colorOptions: [...tagColorNames],
};
