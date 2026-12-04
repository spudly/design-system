/**
 * Contract test for spudly/design-system#461: a non-image (initials)
 * Avatar must render with a 1px border matching its text color.
 *
 * Converted from a source scan to runtime checks in #981: Avatar
 * is a plain function component, so the contract is asserted on
 * the element trees it returns — the initials fallback element
 * is invoked one level to reach the Col it renders, whose props
 * carry the border, and the initials Text element it wraps,
 * whose style carries the matching text color. The image path's
 * element carries no border props. The initials derivation
 * (first + last word initials, or the first two letters of a
 * single-word name) is pinned on the same tree.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

/** Structural shape of the elements Avatar returns. */
type ElementProps = {
  src?: string;
  style?: { width?: number; height?: number; color?: string };
  borderWidth?: number;
  borderColor?: string;
  backgroundColor?: string;
  children?: ReactNode;
};
type AvatarElement = ReactElement<ElementProps>;
type AvatarComponent = (props: { src?: string; name: string; size?: number }) => AvatarElement;

const dist: Record<string, unknown> = await loadInternalDist();
const Avatar = dist.Avatar as AvatarComponent;

/** Invoke the initials fallback element to reach the Col it renders. */
function fallbackColumn(name: string, size?: number): AvatarElement {
  const fallback = Avatar({ name, size });
  const renderFallback = fallback.type as (props: ElementProps) => AvatarElement;
  return renderFallback(fallback.props);
}

void test("the initials fallback has a 1px border (#461)", () => {
  const column = fallbackColumn("Ada Lovelace");
  assert.equal(
    column.props.borderWidth,
    1,
    "Avatar Fallback must set borderWidth 1 so non-image avatars render a 1px border (#461)",
  );
});

void test("the fallback border matches the initials text color (#461)", () => {
  const column = fallbackColumn("Ada Lovelace");
  assert.equal(
    column.props.borderColor,
    "$primaryEmphasis",
    'Avatar Fallback must set borderColor "$primaryEmphasis" so the border matches the initials text color (#461)',
  );
  const initials = column.props.children as AvatarElement;
  assert.equal(
    initials.props.style?.color,
    "$primaryEmphasis",
    "Avatar initials must render in $primaryEmphasis, the token the border matches (#461)",
  );
});

void test("the initials are the first and last name words' initials", () => {
  const column = fallbackColumn("Ada Byron Lovelace");
  const initials = column.props.children as AvatarElement;
  assert.equal(initials.props.children, "AL");
  const single = fallbackColumn("Madonna");
  const singleInitials = single.props.children as AvatarElement;
  assert.equal(
    singleInitials.props.children,
    "MA",
    "a single-word name takes its first two letters",
  );
});

void test("image avatars carry no border (#461)", () => {
  const image = Avatar({ src: "https://example.com/ada.png", name: "Ada Lovelace" });
  assert.equal(image.props.src, "https://example.com/ada.png");
  assert.equal(
    image.props.borderWidth,
    undefined,
    "the image element must not gain a border (#461)",
  );
  assert.equal(
    image.props.borderColor,
    undefined,
    "the image element must not gain a border (#461)",
  );
});
