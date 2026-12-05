/**
 * design-system/no-margin-spacing — inter-item spacing belongs to
 * the parent, never to margins on individual elements (#209).
 *
 * Stephen's direction (review on PR #195, recorded on #209):
 *
 * > we need to change how we add space between items. Space between
 * > items should be controlled by the parent (via gap and padding),
 * > not by setting margin on individual elements.
 *
 * So this rule reports margin usage in the files the config scopes
 * it to (src/widgets/** and src/pages/**):
 *
 * - Any Tamagui margin prop set on an element: `margin`,
 *   `marginTop`, `marginBottom`, `marginLeft`, `marginRight`,
 *   `marginHorizontal`, `marginVertical`, and the logical family
 *   (`marginStart`, `marginEnd`, `marginInline*`, `marginBlock*`).
 *   The set is the margin subset of Tamagui's style props (see
 *   styleProps.ts). A `$`-token value (`marginTop="$4"`) is the same
 *   prop and is reported the same way.
 * - Any margin key inside a style object carried by a
 *   style-bearing attribute: the `style` prop's object, a
 *   media/variant object (`$gtSm={{ ... }}`), a pseudo-style
 *   object (`hoverStyle`, `pressStyle`, ...), or a spread whose
 *   visible keys include one — whether the spread is the
 *   attribute itself (`{...(cond ? { marginTop: ... } : {})}`)
 *   or nested inside the object (`style={{ ...{ marginTop: 8 } }}`).
 *   Objects the rule cannot see into (opaque spreads, variables)
 *   are not inspected — the same sight limit the no-page-styling
 *   rule documents. An inline object on a NON-style attribute
 *   (e.g. `options={{ ... }}`) is data, not styling, and is
 *   likewise not inspected. Style arrays (`style={[...]}`) and
 *   style-bearing properties nested inside a spread object
 *   (`{...{ style: { ... } }}`) ARE inspected: their visible
 *   objects are style objects in every sense that matters here.
 *
 * Deliberately NOT reported:
 *
 * - Positioning offsets (`top`, `right`, `bottom`, `left`, `inset`,
 *   ...): DismissibleBanner's dismiss placement is done with
 *   relative-position offsets (PR #193), and positioning is not
 *   inter-item spacing.
 * - `styled()` config objects and other non-JSX objects: the
 *   issue scopes the rule to style props and `style` objects.
 *   (Switch's thumb carries a documented 2px top margin inside a
 *   styled() config for optical centering — not inter-item
 *   spacing, and outside this rule's sight by design.)
 * - Padding and gap: those are the parent-side mechanisms this
 *   rule exists to steer code toward.
 *
 * Margins that are not inter-item spacing at all — e.g. an `auto`
 * margin aligning an element inside its row — are still reported:
 * the rule is name-based and cannot judge intent. Such a line
 * carries an eslint-disable comment stating why it stays (see
 * SelectField's item indicator), which is the explicit, in-code
 * call-out #209 asks for instead of a silent exemption.
 *
 * Dormancy: like the #119 rule, this is wired at "error" in
 * eslint.config.ts but cannot fire today — the shared
 * `typescriptPendingIgnores` block ignores every .ts/.tsx file
 * (typescript-eslint has no TypeScript 7 parser yet). It activates
 * with no further change at the TS lint restoration
 * (eslint-config issue #8). The #209 sweep converted the codebase
 * proactively, so activation is a non-event.
 */
import { styleProps } from "./styleProps.js";

// styleProps.ts is exactly this rule's ban set (the margin subset,
// marginTrim excluded there) — no derivation remains.
export const marginProps = new Set(styleProps);

// Only the report surface of ESLint's rule context is used here;
// the nodes passed around are the structural shapes below, not
// the parser's full ESTree types.
type RuleContext = {
  report: (descriptor: {
    node: unknown;
    messageId: string;
    data?: Record<string, string>;
  }) => void;
};

type AstExpression =
  | {
      type: "ObjectExpression";
      properties: (
        | {
            type: "Property";
            computed: boolean;
            key: {
              type: string;
              name?: string;
              value?: string | number | boolean | null;
            };
            value: AstExpression;
          }
        | { type: "SpreadElement"; argument: AstExpression }
        | { type: string }
      )[];
    }
  | {
      type: "ConditionalExpression";
      consequent: AstExpression;
      alternate: AstExpression;
    }
  | {
      type: "LogicalExpression";
      operator: string;
      left: AstExpression;
      right: AstExpression;
    }
  | { type: "SpreadElement"; argument: AstExpression }
  | { type: "ArrayExpression"; elements: (AstExpression | null)[] }
  | { type: string };

type JsxAttributeNode =
  | { type: "JSXSpreadAttribute"; argument: AstExpression }
  | {
      type: "JSXAttribute";
      name: { name: string | { name: string } };
      value: { type: string; expression?: AstExpression } | null;
    };

function isMarginKey(key: string): boolean {
  return typeof key === "string" && marginProps.has(key);
}

/**
 * The statically known name of an object property, or undefined
 * when the name is computed from a runtime value. A computed
 * Literal (`["marginTop"]`) is known; a computed identifier or
 * member expression (`[style]`, `[styles.key]`) is not — the
 * identifier's spelling is a variable name, not the key.
 */
function staticPropertyKey(
  property: Extract<AstExpression, { type: "ObjectExpression" }>["properties"][number],
): string | number | boolean | null | undefined {
  if (property.type !== "Property") return undefined;
  if (property.computed) {
    return property.key.type === "Literal" ? property.key.value : undefined;
  }
  return property.key.name ?? property.key.value;
}

function checkObjectKeys(
  context: RuleContext,
  node: Extract<AstExpression, { type: "ObjectExpression" }>,
) {
  for (const property of node.properties) {
    if (property.type === "SpreadElement") {
      // A spread inside the object whose argument is visibly an
      // object (or a conditional/logical over objects) carries
      // keys the same way the object's own keys do — look inside
      // it. Opaque spreads (identifiers, calls) stay out of sight.
      checkStyleObject(context, property.argument);
      continue;
    }
    if (property.type !== "Property") continue;
    const key = staticPropertyKey(property);
    if (typeof key !== "string") {
      // Computed keys (`[styles.key]`, `[someVar]`) have no
      // statically known name: the property cannot be classified
      // as a margin key or a style-bearing property, and string
      // checks must not run on a non-string.
      continue;
    }
    if (isMarginKey(key)) {
      context.report({ node: property, messageId: "marginKey", data: { name: key } });
    } else if (isStyleBearingAttribute(key)) {
      // A style-bearing property nested in the object (e.g. the
      // `style` key of a JSX spread's props object) carries a
      // style object of its own — inspect its visible keys.
      checkStyleObject(context, property.value);
    }
  }
}

function checkStyleArray(
  context: RuleContext,
  node: Extract<AstExpression, { type: "ArrayExpression" }>,
) {
  // Style arrays (`style={[base, { marginTop: 8 }]}`) are a
  // supported React Native form — inspect each visible element
  // the same way as a standalone style object.
  for (const element of node.elements) {
    if (element) checkStyleObject(context, element);
  }
}

function checkStyleObject(context: RuleContext, node: AstExpression) {
  switch (node.type) {
    case "ObjectExpression": {
      checkObjectKeys(context, node);
      break;
    }
    case "ConditionalExpression": {
      checkStyleObject(context, node.consequent);
      checkStyleObject(context, node.alternate);
      break;
    }
    case "LogicalExpression": {
      // `a || b` and `a ?? b` return `a` when it is truthy or
      // non-nullish, so a visible object on the left can be the
      // applied style — inspect it too. `a && b` returns `a`
      // only when falsy, and an object literal never is, so a
      // left-hand object is never applied there.
      if (node.operator !== "&&") checkStyleObject(context, node.left);
      checkStyleObject(context, node.right);
      break;
    }
    case "SpreadElement": {
      // A spread whose argument is visibly an object (e.g.
      // inside a style array) carries keys the same way the
      // enclosing value does.
      checkStyleObject(context, node.argument);
      break;
    }
    case "ArrayExpression": {
      checkStyleArray(context, node);
      break;
    }
    default: {
      // Identifiers, calls, spreads of unseen objects: the rule
      // cannot see their keys, so it stays silent (documented
      // sight limit, mirroring the no-page-styling rule).
      break;
    }
  }
}

function isStyleBearingAttribute(name: string): boolean {
  // Only style-bearing attributes can style the element: the
  // `style` prop, a `$`-prefixed media/variant object, or the
  // `*Style` family (hoverStyle, pressStyle, contentContainerStyle,
  // ...). An inline object on any other attribute is data, not
  // styling, so its keys are not the rule's business.
  return name === "style" || name.startsWith("$") || name.endsWith("Style");
}

function checkAttribute(context: RuleContext, attribute: JsxAttributeNode) {
  if (attribute.type === "JSXSpreadAttribute") {
    checkStyleObject(context, attribute.argument);
    return;
  }
  const { name } = attribute.name;
  if (typeof name !== "string") {
    // Namespaced attribute names (JSXNamespacedName, e.g.
    // `xlink:href`) destructure to a node, not a string — they
    // are never margin props or style-bearing attributes, so
    // there is nothing to check (and the string checks below
    // must not run on them).
    return;
  }
  if (marginProps.has(name)) {
    context.report({ node: attribute, messageId: "marginProp", data: { name } });
    return;
  }
  // A style-bearing attribute whose value is an inline object —
  // the `style` prop, a `$`-media/variant object, a pseudo-style
  // object — can carry margin keys; check the keys it visibly holds.
  const value = attribute.value;
  if (isStyleBearingAttribute(name) && value?.type === "JSXExpressionContainer") {
    checkStyleObject(context, value.expression);
  }
}

const noMarginSpacing = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Inter-item spacing belongs to the parent (gap/padding), not to margins on individual elements: no margin props and no margin keys in style objects.",
    },
    messages: {
      marginProp:
        "'{{name}}' puts space between items on the element itself. Spacing between items belongs to the parent: use gap on the parent stack or padding on the parent container instead.",
      marginKey:
        "'{{name}}' in a style object puts space between items on the element itself. Spacing between items belongs to the parent: use gap on the parent stack or padding on the parent container instead.",
    },
    schema: [],
  },
  create(context: RuleContext) {
    return {
      JSXOpeningElement(node: { attributes: JsxAttributeNode[] }) {
        for (const attribute of node.attributes) checkAttribute(context, attribute);
      },
    };
  },
};

export default { rules: { "no-margin-spacing": noMarginSpacing } };
