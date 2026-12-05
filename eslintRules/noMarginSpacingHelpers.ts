// Structural node shapes for design-system/no-margin-spacing
// (#209): the rule dispatches on `type` and reads only the fields
// below, not the parser's full ESTree types. Split out of
// noMarginSpacing.ts for the shared max-lines cap, the same way
// noSourceReadsInTests.ts splits its helpers out.

/** Only the report surface of ESLint's rule context is used. */
export type RuleContext = {
  report: (descriptor: {
    node: unknown;
    messageId: string;
    data?: Record<string, string>;
  }) => void;
};

export type AstKey = {
  type: string;
  name?: string;
  value?: string | number | boolean | null;
};

export type AstProperty = {
  type: "Property";
  computed: boolean;
  key: AstKey;
  value: AstExpression;
};

export type AstSpread = { type: "SpreadElement"; argument: AstExpression };

export type AstObject = {
  type: "ObjectExpression";
  properties: (AstProperty | AstSpread)[];
};

export type AstExpression =
  | AstObject
  | { type: "ConditionalExpression"; consequent: AstExpression; alternate: AstExpression }
  | { type: "LogicalExpression"; operator: string; left: AstExpression; right: AstExpression }
  | AstSpread
  | { type: "ArrayExpression"; elements: (AstExpression | null)[] }
  // Every other expression kind (identifiers, calls, literals, ...):
  // the rule cannot see its keys, so checkStyleObject's default
  // case stays silent on it.
  | { type: "OtherExpression" };

export type JsxAttributeNode =
  | { type: "JSXSpreadAttribute"; argument: AstExpression }
  | {
      type: "JSXAttribute";
      name: { name: string | { name: string } };
      value: { type: string; expression?: AstExpression } | null;
    };

/**
 * The statically known name of an object property, or undefined
 * when the name is computed from a runtime value. A computed
 * Literal (`["marginTop"]`) is known; a computed identifier or
 * member expression (`[style]`, `[styles.key]`) is not — the
 * identifier's spelling is a variable name, not the key.
 */
export function staticPropertyKey(
  property: AstProperty,
): string | number | boolean | null | undefined {
  if (property.computed) {
    return property.key.type === "Literal" ? property.key.value : undefined;
  }
  return property.key.name ?? property.key.value;
}
