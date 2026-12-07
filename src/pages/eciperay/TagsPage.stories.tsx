/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import type { TagColorName } from "../../themes/tagColors.js";
import { tagsFixture } from "../shared/fixtures/tagsFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { adminTagsNavFixture } from "../shared/fixtures/adminTagsNavFixture.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { TagsPage, type TagsPageTag } from "./TagsPage.js";

const meta: Meta<typeof TagsPage> = {
  title: "Pages/Eciperay/TagsPage",
  component: TagsPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof TagsPage>;


const noop = () => { /* noop */ };

/** Static (non-editing) TagsPage props shared by the loading stories (#979 tranche 2). */
const staticTagsProps = {
  footer: eciperayFooterFixture,
  adminNav: adminTagsNavFixture,
  colorOptions: tagsFixture.colorOptions,
  onNameChange: noop,
  onColorChange: noop,
  onCreate: noop,
  onDelete: noop,
};

/**
 * The stateful inline-edit story shell (#979 tranche 2): holds
 * the tag list and the editor draft the way a host screen
 * would. `failing` makes every mutating handler report failure
 * (#374); `startEditing` opens the first tag's editor.
 */
function EditableTagsStory({
  initialTags,
  name,
  color,
  startEditing = false,
  failing = false,
}: {
  initialTags: TagsPageTag[];
  name: string;
  color: TagColorName;
  startEditing?: boolean;
  failing?: boolean;
}) {
  const [tags, setTags] = useState<TagsPageTag[]>(initialTags);
  const [editingTagId, setEditingTagId] = useState<string | null>(
    startEditing ? (initialTags[0]?.id ?? null) : null,
  );
  const [editName, setEditName] = useState(initialTags[0]?.name ?? "");
  const [editColor, setEditColor] = useState<TagColorName>(initialTags[0]?.color ?? "indigo");
  return (
    <TagsPage
      footer={eciperayFooterFixture}
      adminNav={adminTagsNavFixture}
      tags={failing ? initialTags : tags}
      name={name}
      color={color}
      colorOptions={tagsFixture.colorOptions}
      onNameChange={noop}
      onColorChange={noop}
      onCreate={failing ? () => false : noop}
      onDelete={failing ? () => false : noop}
      {...(failing ? { initialFailedOperation: "create" as const } : {})}
      editingTagId={editingTagId}
      editName={editName}
      editColor={editColor}
      onStartEdit={(tag: TagsPageTag) => {
        setEditingTagId(tag.id);
        setEditName(tag.name);
        setEditColor(tag.color);
      }}
      onEditNameChange={setEditName}
      onEditColorChange={setEditColor}
      onSaveEdit={
        failing
          ? () => false
          : () => {
              setTags((current) =>
                current.map((tag) =>
                  tag.id === editingTagId ? { ...tag, name: editName, color: editColor } : tag,
                ),
              );
              setEditingTagId(null);
            }
      }
      onCancelEdit={() => {
        setEditingTagId(null);
      }}
    />
  );
}

/**
 * The page's primary story wires the full inline-edit contract
 * (eciperay#254) the way a host screen would: rows offer Edit, and
 * the story holds the controlled draft, starting with no editor open.
 *
 * The last row is a preset-style tag (#375): the host marks it
 * `canEdit: false, canDelete: false`, so its row renders the
 * badge with no Edit/Delete actions — the server would reject
 * either operation, so the page offers neither. The other rows
 * carry no eligibility flags and stay fully actionable, the
 * pre-#375 behavior.
 */
export const WithTags: Story = {
  render: () => (
    <EditableTagsStory
      initialTags={[
        ...tagsFixture.tags,
        { id: "tag-preset", name: "Preset", color: "gray", canEdit: false, canDelete: false },
      ]}
      name="Baking"
      color="purple"
    />
  ),
};

/**
 * Inline rename (eciperay#254): each row offers Edit; starting an
 * edit swaps the row for the name + color form with Save/Cancel.
 * The story holds the draft the way a host screen would.
 */
export const Editing: Story = {
  render: () => (
    <EditableTagsStory
      initialTags={tagsFixture.tags}
      name=""
      color={tagsFixture.colorOptions[0] ?? "indigo"}
      startEditing
    />
  ),
};

/**
 * Save failures (#374): every mutating handler reports failure
 * (returns `false`), so Add, Save (the first tag's editor is
 * open), and Delete on the other rows each surface the page's
 * own dismissible error alert naming the failed operation.
 * The create failure is also seeded via
 * `initialFailedOperation`, so the alert is already on screen
 * in a static capture — the Android visual-regression driver
 * and Chromatic snapshots never press a control, and an
 * unseeded baseline would cover only the editor, not the
 * error surface this story exists to pin.
 */
export const FailingSaves: Story = {
  render: () => (
    <EditableTagsStory
      initialTags={tagsFixture.tags}
      name="Baking"
      color="purple"
      startEditing
      failing
    />
  ),
};

export const Loading: Story = { render: () => <TagsPage {...staticTagsProps} tags={[]} loading name="" color={tagsFixture.colorOptions[0] ?? "indigo"} /> };

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      height="100%"
      overlay={
        <TagsPage
                  {...staticTagsProps}
                  tags={tagsFixture.tags}
                  loading
                  name=""
                  color={tagsFixture.colorOptions[0] ?? "indigo"}
                  onStartEdit={noop}
                />
      }
    >
      <TagsPage
              {...staticTagsProps}
              tags={tagsFixture.tags}
              name=""
              color={tagsFixture.colorOptions[0] ?? "indigo"}
              onStartEdit={noop}
            />
    </SkeletonOverlayFrame>
  ),
};
