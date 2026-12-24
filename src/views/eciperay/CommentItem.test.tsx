/**
 * Tests for CommentItem (#1032 tranche 9): one comment in a
 * thread — author line, body (or the inline editor while
 * editing), the stale marker, and the permission-gated
 * Edit/Save/Cancel/Delete actions whose labels come from the
 * voice object. Rendered under the fixture voice through the
 * shared SSR harness; the loading state's skeleton swap is
 * pinned by the absence of the author/body copy.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtmlWithVoice,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const loadRuntime = createSsrLoader((dist) => ({
  CommentItem: dist.CommentItem as TestComponent,
}));

const baseProps = {
  authorName: "Melody Sorensen",
  body: "The sauce needs another minute on the heat.",
};

void test("CommentItem is exported from the built internal per-component view surface", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.CommentItem, "function", "CommentItem must be exported");
});

void describe("CommentItem SSR", () => {
  void test("renders the author line and body, with no actions when the viewer has no permissions", async () => {
    const { CommentItem } = await loadRuntime();
    const html = await renderToHtmlWithVoice(<CommentItem {...baseProps} />);
    assert.ok(html.includes("Melody Sorensen"), "the author name renders");
    assert.ok(html.includes("The sauce needs another minute on the heat."), "the body renders");
    assert.ok(!html.includes("Edit"), "no edit action without canEdit");
    assert.ok(!html.includes("Delete"), "no delete action without canDelete");
  });

  void test("canEdit shows Edit and canDelete shows Delete, both from the voice object", async () => {
    const { CommentItem } = await loadRuntime();
    const html = await renderToHtmlWithVoice(<CommentItem {...baseProps} canEdit canDelete />);
    assert.ok(html.includes("Edit"), "the edit action renders for the author");
    assert.ok(html.includes("Delete"), "the delete action renders when deletion is allowed");
  });

  void test("editing swaps the body for the draft editor and offers Save/Cancel instead of Edit", async () => {
    const { CommentItem } = await loadRuntime();
    const html = await renderToHtmlWithVoice(
      <CommentItem
        {...baseProps}
        canEdit
        isEditing
        editDraft="Rewritten draft text for the comment."
        onEditDraftChange={() => {}}
        onSaveEdit={() => {}}
        onCancelEdit={() => {}}
      />,
    );
    assert.ok(html.includes("Rewritten draft text for the comment."), "the editor holds the draft");
    assert.ok(
      !html.includes("The sauce needs another minute"),
      "the saved body is replaced while editing",
    );
    assert.ok(html.includes("Save"), "the save action renders in the editor");
    assert.ok(html.includes("Cancel"), "the cancel action renders in the editor");
    assert.ok(!html.includes(">Edit<"), "the edit action is gone while editing");
  });

  void test("a stale comment renders the warning glyph under its accessible hint", async () => {
    const { CommentItem } = await loadRuntime();
    const html = await renderToHtmlWithVoice(
      <CommentItem {...baseProps} isStale staleHintLabel="Based on an older version" />,
    );
    assert.ok(html.includes("⚠"), "the stale glyph renders beside the author");
    assert.ok(html.includes("Based on an older version"), "the hint carries the glyph's meaning");
    const fresh = await renderToHtmlWithVoice(<CommentItem {...baseProps} />);
    assert.ok(!fresh.includes("⚠"), "no marker on a current-version comment");
  });

  void test("loading replaces author and body with skeletons", async () => {
    const { CommentItem } = await loadRuntime();
    const html = await renderToHtmlWithVoice(<CommentItem {...baseProps} loading />);
    assert.ok(!html.includes("Melody Sorensen"), "the author line is a bone while loading");
    assert.ok(!html.includes("The sauce needs another minute"), "the body is a bone while loading");
  });
});
