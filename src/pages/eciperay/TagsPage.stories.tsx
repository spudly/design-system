/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import type { TagColorName } from "../../themes/tagColors.js";
import { tagsFixture, eciperayFooterFixture, adminTagsNavFixture } from "../shared/fixtures.js";

import { TagsPage, type TagsPageTag } from "./TagsPage.js";

const meta: Meta<typeof TagsPage> = {
  title: "Pages/Eciperay/TagsPage",
  component: TagsPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof TagsPage>;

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
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [tags, setTags] = useState<TagsPageTag[]>([
      ...tagsFixture.tags,
      { id: "tag-preset", name: "Preset", color: "gray", canEdit: false, canDelete: false },
    ]);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editingTagId, setEditingTagId] = useState<string | null>(null);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editName, setEditName] = useState(tagsFixture.tags[0]?.name ?? "");
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editColor, setEditColor] = useState<TagColorName>(
      tagsFixture.tags[0]?.color ?? "indigo",
    );
    return (
      <>
        <TagsPage
          footer={eciperayFooterFixture}
          adminNav={adminTagsNavFixture}
          tags={tags}
          name="Baking"
          color="purple"
          colorOptions={tagsFixture.colorOptions}
          onNameChange={() => { /* noop */ }}
          onColorChange={() => { /* noop */ }}
          onCreate={() => { /* noop */ }}
          onDelete={() => { /* noop */ }}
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
          onSaveEdit={() => {
            setTags((current) =>
              current.map((tag) =>
                tag.id === editingTagId ? { ...tag, name: editName, color: editColor } : tag,
              ),
            );
            setEditingTagId(null);
          }}
          onCancelEdit={() => {
            setEditingTagId(null);
          }}
        />
      </>
    );
  },
};

/**
 * Inline rename (eciperay#254): each row offers Edit; starting an
 * edit swaps the row for the name + color form with Save/Cancel.
 * The story holds the draft the way a host screen would.
 */
export const Editing: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [tags, setTags] = useState<TagsPageTag[]>(tagsFixture.tags);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editingTagId, setEditingTagId] = useState<string | null>(
      tagsFixture.tags[0]?.id ?? null,
    );
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editName, setEditName] = useState(tagsFixture.tags[0]?.name ?? "");
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editColor, setEditColor] = useState<TagColorName>(
      tagsFixture.tags[0]?.color ?? "indigo",
    );
    return (
      <>
        <TagsPage
          footer={eciperayFooterFixture}
          adminNav={adminTagsNavFixture}
          tags={tags}
          name=""
          color={tagsFixture.colorOptions[0] ?? "indigo"}
          colorOptions={tagsFixture.colorOptions}
          onNameChange={() => { /* noop */ }}
          onColorChange={() => { /* noop */ }}
          onCreate={() => { /* noop */ }}
          onDelete={() => { /* noop */ }}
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
          onSaveEdit={() => {
            setTags((current) =>
              current.map((tag) =>
                tag.id === editingTagId ? { ...tag, name: editName, color: editColor } : tag,
              ),
            );
            setEditingTagId(null);
          }}
          onCancelEdit={() => {
            setEditingTagId(null);
          }}
        />
      </>
    );
  },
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
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editingTagId, setEditingTagId] = useState<string | null>(
      tagsFixture.tags[0]?.id ?? null,
    );
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editName, setEditName] = useState(tagsFixture.tags[0]?.name ?? "");
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editColor, setEditColor] = useState<TagColorName>(
      tagsFixture.tags[0]?.color ?? "indigo",
    );
    return (
      <>
        <TagsPage
          footer={eciperayFooterFixture}
          adminNav={adminTagsNavFixture}
          tags={tagsFixture.tags}
          name="Baking"
          color="purple"
          colorOptions={tagsFixture.colorOptions}
          onNameChange={() => { /* noop */ }}
          onColorChange={() => { /* noop */ }}
          onCreate={() => false}
          onDelete={() => false}
          initialFailedOperation="create"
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
          onSaveEdit={() => false}
          onCancelEdit={() => {
            setEditingTagId(null);
          }}
        />
      </>
    );
  },
};

export const Loading: Story = {
  render: () => (
    <>
      <TagsPage
        footer={eciperayFooterFixture}
        adminNav={adminTagsNavFixture}
        tags={[]}
        loading
        name=""
        color={tagsFixture.colorOptions[0] ?? "indigo"}
        colorOptions={tagsFixture.colorOptions}
        onNameChange={() => { /* noop */ }}
        onColorChange={() => { /* noop */ }}
        onCreate={() => { /* noop */ }}
        onDelete={() => { /* noop */ }}
      />
    </>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <View position="relative" height="100%">
      <TagsPage
        footer={eciperayFooterFixture}
        adminNav={adminTagsNavFixture}
        tags={tagsFixture.tags}
        name=""
        color={tagsFixture.colorOptions[0] ?? "indigo"}
        colorOptions={tagsFixture.colorOptions}
        onNameChange={() => { /* noop */ }}
        onColorChange={() => { /* noop */ }}
        onCreate={() => { /* noop */ }}
        onDelete={() => { /* noop */ }}
        onStartEdit={() => { /* noop */ }}
      />
      <View
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.45}
        pointerEvents="none"
      >
        <TagsPage
          footer={eciperayFooterFixture}
          adminNav={adminTagsNavFixture}
          tags={tagsFixture.tags}
          loading
          name=""
          color={tagsFixture.colorOptions[0] ?? "indigo"}
          colorOptions={tagsFixture.colorOptions}
          onNameChange={() => { /* noop */ }}
          onColorChange={() => { /* noop */ }}
          onCreate={() => { /* noop */ }}
          onDelete={() => { /* noop */ }}
          onStartEdit={() => { /* noop */ }}
        />
      </View>
    </View>
  ),
};
