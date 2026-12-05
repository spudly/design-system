import type { SearchHelpContent } from "./overlays/SearchHelpPopover.js";

/**
 * The search-syntax help content the search stories show
 * (#973, shared #979 final tranche): the SearchField and
 * AppTopBar stories both demo the in-field help trigger with
 * the same syntax entries, so the content lives here once.
 */
export const searchHelpFixture: SearchHelpContent = {
  label: "Search syntax",
  title: "Search syntax",
  intro: "Combine these in the search field to narrow results.",
  entries: [
    { syntax: "title:", description: "Match words in the title, e.g. title:soup." },
    { syntax: "ingredient:", description: "Match recipes using an ingredient." },
    { syntax: "tag:", description: "Match a tag." },
    { syntax: '"quoted phrase"', description: "Match the exact phrase." },
    { syntax: "-ingredient:", description: "Exclude recipes using an ingredient." },
    { syntax: "calories:<600", description: "Match under a calorie limit." },
    { syntax: "satiety:>4", description: "Match above a satiety score." },
    { syntax: "sort:rating", description: "Sort the results, e.g. sort:rating or sort:newest." },
  ],
};
