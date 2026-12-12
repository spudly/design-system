import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../widgets/data/Text.js";
import { Row } from "../widgets/layout/Row.js";
import { Col } from "../widgets/layout/Col.js";

import { AddIcon } from "./AddIcon.js";
import { AdminIcon } from "./AdminIcon.js";
import { BackIcon } from "./BackIcon.js";
import { BookmarkIcon } from "./BookmarkIcon.js";
import { CollapsedIcon } from "./CollapsedIcon.js";
import { CollapsibleIcon } from "./CollapsibleIcon.js";
import { ExpandedIcon } from "./ExpandedIcon.js";
import { EyeIcon } from "./EyeIcon.js";
import { EyeOffIcon } from "./EyeOffIcon.js";
import { FeedbackIcon } from "./FeedbackIcon.js";
import { HomeIcon } from "./HomeIcon.js";
import { Icon, type IconElement } from "./Icon.js";
import { MealsIcon } from "./MealsIcon.js";
import { PrintIcon } from "./PrintIcon.js";
import { ProfileIcon } from "./ProfileIcon.js";
import { RecipesIcon } from "./RecipesIcon.js";
import { ReviewIcon } from "./ReviewIcon.js";
import { SettingsIcon } from "./SettingsIcon.js";
import { ShareIcon } from "./ShareIcon.js";
import { SharedIcon } from "./SharedIcon.js";
import { TagsIcon } from "./TagsIcon.js";
import { ThumbsDownIcon } from "./ThumbsDownIcon.js";
import { TrashIcon } from "./TrashIcon.js";
import { VersesIcon } from "./VersesIcon.js";
import { WarningIcon } from "./WarningIcon.js";

const meta: Meta<typeof Icon> = {
  title: "Widgets/Icons",
  component: Icon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof Icon>;

// Sample glyph data for exercising the base renderer directly: the
// official Feather home elements. Callers normally use the per-icon
// components (HomeIcon and friends below), which supply their own.
const sampleElements: IconElement[] = [
  { kind: "path", d: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
  { kind: "polyline", points: "9 22 9 12 15 12 15 22" },
];

export const Default: Story = {
  args: { elements: sampleElements, size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { elements: sampleElements, size: 48, color: "#333333" },
};

const galleryIcons = [
  { name: "AddIcon", Icon: AddIcon },
  { name: "AdminIcon", Icon: AdminIcon },
  { name: "BookmarkIcon", Icon: BookmarkIcon },
  { name: "BackIcon", Icon: BackIcon },
  { name: "CollapsedIcon", Icon: CollapsedIcon },
  { name: "ExpandedIcon", Icon: ExpandedIcon },
  { name: "EyeIcon", Icon: EyeIcon },
  { name: "EyeOffIcon", Icon: EyeOffIcon },
  { name: "FeedbackIcon", Icon: FeedbackIcon },
  { name: "HomeIcon", Icon: HomeIcon },
  { name: "MealsIcon", Icon: MealsIcon },
  { name: "PrintIcon", Icon: PrintIcon },
  { name: "ProfileIcon", Icon: ProfileIcon },
  { name: "RecipesIcon", Icon: RecipesIcon },
  { name: "ReviewIcon", Icon: ReviewIcon },
  { name: "SettingsIcon", Icon: SettingsIcon },
  { name: "VersesIcon", Icon: VersesIcon },
  { name: "ShareIcon", Icon: ShareIcon },
  { name: "SharedIcon", Icon: SharedIcon },
  { name: "TagsIcon", Icon: TagsIcon },
  { name: "ThumbsDownIcon", Icon: ThumbsDownIcon },
  { name: "TrashIcon", Icon: TrashIcon },
  { name: "WarningIcon", Icon: WarningIcon },
];

/** Every icon component in the module, at Feather's native 24px. */
export const AllIcons: Story = {
  render: () => (
    <Row wrap gap="l" maxWidth={520}>
      {galleryIcons.map(({ name, Icon: Glyph }) => (
        <Col key={name} center gap="xs" width={110}>
          <Glyph size={24} color="#333333" />
          <Text variant="hint">{name}</Text>
        </Col>
      ))}
    </Row>
  ),
};

/** CollapsibleIcon in both states: one chevron pointing right while collapsed, rotated down while expanded (#455). */
export const Collapsible: Story = {
  render: () => (
    <Row gap="l">
      <Col center gap="xs" width={110}>
        <CollapsibleIcon isOpen={false} size={24} color="#333333" />
        <Text variant="hint">Collapsed</Text>
      </Col>
      <Col center gap="xs" width={110}>
        <CollapsibleIcon isOpen={true} size={24} color="#333333" />
        <Text variant="hint">Expanded</Text>
      </Col>
    </Row>
  ),
};
