/**
 * The margin subset of Tamagui's style props: the 15 margin prop
 * names from `stylePropsAll` in @tamagui/helpers, minus `marginTrim`
 * (it adds no margin to the element \u2014 it controls how a container
 * trims its children's margins, which is parent-owned spacing).
 *
 * This table once carried the full Tamagui style-prop surface for
 * the no-page-styling rule, but that rule no longer derives its ban
 * set from a table (#297), leaving the no-margin-spacing rule
 * (./noMarginSpacing.mjs) as the only consumer \u2014 and it only ever
 * used these margin names. The table is the margin set itself now;
 * when the margin rule moves to @spudly/eslint-config, this table
 * travels with it.
 */
export const styleProps = new Set([
  "margin",
  "marginBlock",
  "marginBlockEnd",
  "marginBlockStart",
  "marginBottom",
  "marginEnd",
  "marginHorizontal",
  "marginInline",
  "marginInlineEnd",
  "marginInlineStart",
  "marginLeft",
  "marginRight",
  "marginStart",
  "marginTop",
  "marginVertical",
]);
